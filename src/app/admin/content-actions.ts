"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertSession } from "@/lib/auth/guards";
import { env } from "@/lib/env";
import type { ActionState } from "@/lib/admin/action-state";
import { writeAuditLog } from "@/lib/data/admin";
import { isPlaceholderText, readSetting, writeSetting } from "@/lib/data/settings";
import { getStore, StoreError, type Store } from "@/lib/store";
import { REASON_CATEGORIES } from "@/lib/store/types";
import { createSignedUpload, removeObjects, storageMode } from "@/lib/storage";
import { MEDIA_KINDS, STORAGE_PATH, UPLOAD_TARGETS, type Bucket, type UploadTarget } from "@/lib/storage/media-types";
import { hashAnswer } from "@/lib/treasure";

/* ───────────────────────────── helpers ───────────────────────────── */

class NoStoreError extends Error {}

async function adminStore(): Promise<Store> {
  await assertSession("admin");
  const store = getStore("service");
  if (!store) throw new NoStoreError();
  return store;
}

/** Normalises line endings and strips control / bidi-override characters. */
function clean(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, "")
    .trim();
}

const req = (label: string, max: number) =>
  z
    .string({ error: `${label} is required.` })
    .transform(clean)
    .pipe(z.string().min(1, `${label} is required.`).max(max, `${label} must be at most ${max} characters.`));

const opt = (label: string, max: number) =>
  z
    .string()
    .optional()
    .transform((v) => (v ? clean(v) : ""))
    .pipe(z.string().max(max, `${label} must be at most ${max} characters.`))
    .transform((v) => (v === "" ? null : v));

const bool = z.preprocess((v) => v === "on" || v === "true", z.boolean());
const int = (min: number, max: number, label: string) =>
  z.coerce.number({ error: `${label} must be a number.` }).int().min(min, `${label} is too small.`).max(max, `${label} is too large.`);
const optInt = z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int().positive().max(20000).nullable());
const idField = z.preprocess((v) => (v === "" || v == null ? null : v), z.uuid().nullable());
const dateField = z.preprocess(
  (v) => (v === "" || v == null ? null : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date.").nullable(),
);

/** An uploaded file path that must live in the given folder. */
const media = (folder: string) =>
  z.preprocess(
    (v) => (v === "" || v == null ? null : v),
    z
      .string()
      .refine((p) => STORAGE_PATH.test(p) && p.startsWith(`${folder}/`), "Invalid file reference.")
      .nullable(),
  );

function form(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") out[k] = v;
  return out;
}

function fail(error: z.ZodError): ActionState {
  return { status: "error", message: error.issues[0]?.message ?? "Please check the form." };
}

async function run(fn: () => Promise<string>): Promise<ActionState> {
  try {
    const message = await fn();
    return { status: "success", message, at: Date.now() };
  } catch (error) {
    if (error instanceof NoStoreError) return { status: "error", message: "No database is configured." };
    if (error instanceof ValidationError) return { status: "error", message: error.message };
    if (error instanceof StoreError) return { status: "error", message: "The database rejected the change. Check for duplicates and try again." };
    if (error instanceof Error && error.message === "Unauthorized") return { status: "error", message: "Your admin session has expired. Sign in again." };
    console.error("[admin] action failed", error);
    return { status: "error", message: "Something went wrong. Please try again." };
  }
}

class ValidationError extends Error {}

function parse<T extends z.ZodType>(schema: T, fd: FormData): z.infer<T> {
  const res = schema.safeParse(form(fd));
  if (!res.success) throw new ValidationError(fail(res.error).message);
  return res.data;
}

function refreshPrivate() {
  revalidatePath("/private", "layout");
  revalidatePath("/admin", "layout");
}
function refreshPublic() {
  revalidatePath("/birthday", "layout");
  revalidatePath("/admin", "layout");
}

/** Removes a replaced file, never failing the save. */
async function dropOld(bucket: Bucket, previous: string | null | undefined, next: string | null) {
  if (previous && previous !== next) await removeObjects(bucket, [previous]).catch(() => undefined);
}

/* ───────────────────────────── uploads ───────────────────────────── */

export type UploadTicket =
  | { ok: true; mode: "supabase"; path: string; bucket: string; token: string; supabaseUrl: string; anonKey: string }
  | { ok: true; mode: "local"; path: string; uploadUrl: string }
  | { ok: false; message: string };

/**
 * Issues an upload slot for one file. The browser then sends the file straight
 * to Supabase Storage (signed URL) or, locally, to /api/admin/upload.
 */
export async function requestUpload(target: string, contentType: string, size: number): Promise<UploadTicket> {
  try {
    await assertSession("admin");
  } catch {
    return { ok: false, message: "Your admin session has expired." };
  }
  if (!(target in UPLOAD_TARGETS)) return { ok: false, message: "Unknown upload type." };
  const t = UPLOAD_TARGETS[target as UploadTarget];
  const kind = MEDIA_KINDS[t.kind];
  const ext = (kind.types as Record<string, string>)[contentType];
  if (!ext) return { ok: false, message: `That file type isn’t allowed. Use ${Object.values(kind.types).join(", ")}.` };
  if (!Number.isFinite(size) || size <= 0 || size > kind.maxBytes) {
    return { ok: false, message: `Files must be under ${Math.round(kind.maxBytes / 1024 / 1024)} MB.` };
  }

  const path = `${t.folder}/${randomUUID()}.${ext}`;
  const mode = storageMode();
  if (mode === "local") {
    return { ok: true, mode, path, uploadUrl: `/api/admin/upload?bucket=${t.bucket}&path=${encodeURIComponent(path)}` };
  }
  if (mode === "supabase") {
    const signed = await createSignedUpload(t.bucket, path);
    if (!signed || !env.supabaseUrl || !env.supabaseAnonKey) return { ok: false, message: "Storage refused the upload." };
    return {
      ok: true,
      mode,
      path,
      token: signed.token,
      bucket: t.bucket === "private-media" ? env.privateBucket : "public-gallery",
      supabaseUrl: env.supabaseUrl,
      anonKey: env.supabaseAnonKey,
    };
  }
  return { ok: false, message: "File storage isn’t configured." };
}

/* ───────────────────────────── public site ───────────────────────────── */

const dedicationSchema = z.object({
  title: req("Title", 120),
  paragraphs: req("Message", 4000),
  signature: req("Signature", 80),
});

export async function saveDedication(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const data = parse(dedicationSchema, fd);
    const paragraphs = data.paragraphs.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
    if (paragraphs.length > 8) throw new ValidationError("Please keep the dedication to 8 paragraphs or fewer.");
    await writeSetting(store, "public_dedication", { title: data.title, paragraphs, signature: data.signature });
    await writeAuditLog("settings.dedication", { type: "site_settings", id: "public_dedication" });
    refreshPublic();
    return "Dedication saved.";
  });
}

/* ───────────────────────────── love letter ───────────────────────────── */

const letterSchema = z.object({
  id: idField,
  heading: opt("Heading", 120),
  body: req("Text", 5000),
  sort_order: int(0, 999, "Order"),
});

export async function saveLetterSection(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const { id, ...data } = parse(letterSchema, fd);
    const row = { ...data, is_placeholder: isPlaceholderText(data.body) };
    if (id) await store.update("private_letter", { id }, row);
    else await store.insert("private_letter", { ...row, section_key: `section-${randomUUID().slice(0, 8)}` });
    await writeAuditLog(id ? "letter.update" : "letter.create", { type: "private_letter", id: id ?? undefined });
    refreshPrivate();
    return id ? "Section saved." : "Section added.";
  });
}

export async function deleteLetterSection(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const { id } = parse(z.object({ id: z.uuid() }), fd);
    await store.remove("private_letter", { id });
    await writeAuditLog("letter.delete", { type: "private_letter", id });
    refreshPrivate();
    return "Section deleted.";
  });
}

export async function saveLetterClosing(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const { text } = parse(z.object({ text: req("Closing line", 200) }), fd);
    await writeSetting(store, "letter_closing", { text });
    await writeAuditLog("settings.letter_closing", { type: "site_settings", id: "letter_closing" });
    refreshPrivate();
    return "Closing line saved.";
  });
}

/* ───────────────────────────── memories ───────────────────────────── */

const memorySchema = z.object({
  id: idField,
  title: req("Title", 120),
  description: opt("Story", 2000),
  memory_date: dateField,
  image_path: media("memories"),
  is_milestone: bool,
  sort_order: int(0, 9999, "Order"),
});

export async function saveMemory(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const { id, ...data } = parse(memorySchema, fd);
    const row = { ...data, is_placeholder: isPlaceholderText(data.title) || isPlaceholderText(data.description) };
    if (id) {
      const [old] = await store.select("private_memories", { eq: { id }, limit: 1 });
      if (!old) throw new ValidationError("That memory no longer exists.");
      await store.update("private_memories", { id }, row);
      await dropOld("private-media", old.image_path, data.image_path);
    } else {
      await store.insert("private_memories", row);
    }
    await writeAuditLog(id ? "memory.update" : "memory.create", { type: "private_memory", id: id ?? undefined });
    refreshPrivate();
    return id ? "Memory saved." : "Memory added.";
  });
}

export async function deleteMemory(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const { id } = parse(z.object({ id: z.uuid() }), fd);
    const [old] = await store.select("private_memories", { eq: { id }, limit: 1 });
    await store.update("treasure_stages", { reward_memory_id: id }, { reward_memory_id: null });
    await store.remove("private_memories", { id });
    if (old?.image_path) await removeObjects("private-media", [old.image_path]).catch(() => undefined);
    await writeAuditLog("memory.delete", { type: "private_memory", id });
    refreshPrivate();
    return "Memory deleted.";
  });
}

/* ───────────────────────────── 365 reasons ───────────────────────────── */

const reasonSchema = z.object({
  number: int(1, 365, "Number"),
  category: z.enum(REASON_CATEGORIES, { error: "Choose a category." }),
  reason: req("Reason", 500),
});

export async function saveReason(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const data = parse(reasonSchema, fd);
    const updated = await store.update("love_reasons", { number: data.number }, {
      category: data.category,
      reason: data.reason,
      is_placeholder: isPlaceholderText(data.reason),
    });
    if (updated.length === 0) throw new ValidationError(`Reason #${data.number} doesn’t exist. Run the seed first.`);
    await writeAuditLog("reason.update", { type: "love_reason", id: String(data.number) });
    refreshPrivate();
    return `Reason #${data.number} saved.`;
  });
}

const categoryAliases = new Map<string, (typeof REASON_CATEGORIES)[number]>(
  REASON_CATEGORIES.flatMap((c) => [
    [c, c],
    [c.replace(/_/g, " "), c],
    [c.replace(/_/g, "-"), c],
  ]),
);

/**
 * Bulk import, one reason per line:
 *   12 | Your laugh in the morning
 *   13 | her_smile | The way you smile at strangers
 * Lines without a number continue from the previous one.
 */
export async function importReasons(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const raw = typeof fd.get("lines") === "string" ? clean(fd.get("lines") as string) : "";
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) throw new ValidationError("Paste at least one reason.");
    if (lines.length > 365) throw new ValidationError("That’s more than 365 lines.");

    let next = 1;
    const updates: { number: number; reason: string; category?: (typeof REASON_CATEGORIES)[number] }[] = [];
    for (const [i, line] of lines.entries()) {
      const parts = line.split("|").map((p) => p.trim());
      let number = next;
      if (/^\d{1,3}$/.test(parts[0] ?? "")) number = Number(parts.shift());
      let category: (typeof REASON_CATEGORIES)[number] | undefined;
      if (parts.length > 1) {
        category = categoryAliases.get(parts[0].toLowerCase());
        if (!category) throw new ValidationError(`Line ${i + 1}: unknown category “${parts[0]}”.`);
        parts.shift();
      }
      const reason = parts.join(" | ").trim();
      if (number < 1 || number > 365) throw new ValidationError(`Line ${i + 1}: numbers go from 1 to 365.`);
      if (!reason || reason.length > 500) throw new ValidationError(`Line ${i + 1}: each reason needs 1–500 characters.`);
      updates.push({ number, reason, category });
      next = number + 1;
    }

    for (let i = 0; i < updates.length; i += 20) {
      await Promise.all(
        updates.slice(i, i + 20).map((u) =>
          store.update("love_reasons", { number: u.number }, {
            reason: u.reason,
            is_placeholder: isPlaceholderText(u.reason),
            ...(u.category ? { category: u.category } : {}),
          }),
        ),
      );
    }
    await writeAuditLog("reason.import", { type: "love_reason" }, { count: updates.length });
    refreshPrivate();
    return `Imported ${updates.length} ${updates.length === 1 ? "reason" : "reasons"}.`;
  });
}

/* ───────────────────────────── music ───────────────────────────── */

const trackSchema = z.object({
  id: idField,
  title: req("Title", 120),
  artist: opt("Artist", 120),
  personal_message: opt("Message", 800),
  audio_path: media("music"),
  artwork_path: media("artwork"),
  duration_seconds: optInt,
  sort_order: int(0, 999, "Order"),
});

export async function saveTrack(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const { id, ...data } = parse(trackSchema, fd);
    const row = { ...data, is_placeholder: isPlaceholderText(data.title) || !data.audio_path };
    if (id) {
      const [old] = await store.select("music_tracks", { eq: { id }, limit: 1 });
      if (!old) throw new ValidationError("That song no longer exists.");
      await store.update("music_tracks", { id }, row);
      await dropOld("private-media", old.audio_path, data.audio_path);
      await dropOld("private-media", old.artwork_path, data.artwork_path);
    } else {
      await store.insert("music_tracks", row);
    }
    await writeAuditLog(id ? "track.update" : "track.create", { type: "music_track", id: id ?? undefined });
    refreshPrivate();
    return id ? "Song saved." : "Song added.";
  });
}

export async function deleteTrack(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const { id } = parse(z.object({ id: z.uuid() }), fd);
    const [old] = await store.select("music_tracks", { eq: { id }, limit: 1 });
    await store.remove("music_tracks", { id });
    if (old) await removeObjects("private-media", [old.audio_path, old.artwork_path]).catch(() => undefined);
    await writeAuditLog("track.delete", { type: "music_track", id });
    refreshPrivate();
    return "Song deleted.";
  });
}

/* ───────────────────────────── treasure hunt ───────────────────────────── */

const stageSchema = z.object({
  id: idField,
  stage_number: int(1, 20, "Stage number"),
  title: req("Title", 120),
  clue: req("Clue", 1500),
  hint: opt("Hint", 500),
  answer: opt("Answer", 200),
  clear_answer: bool,
  reward_message: opt("Reward message", 1500),
  reward_memory_id: idField,
});

export async function saveStage(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const { id, answer, clear_answer, ...data } = parse(stageSchema, fd);
    if (answer && !hashAnswer(answer)) throw new ValidationError("The answer needs letters or numbers.");
    const clash = await store.select("treasure_stages", { eq: { stage_number: data.stage_number }, limit: 1 });
    if (clash[0] && clash[0].id !== id) throw new ValidationError(`Stage ${data.stage_number} already exists.`);

    // The answer is write-only: only its hash is stored, and it is never sent back.
    const answerPatch = answer ? { answer_hash: hashAnswer(answer) } : clear_answer ? { answer_hash: null } : {};
    const row = { ...data, ...answerPatch, is_placeholder: isPlaceholderText(data.clue) || isPlaceholderText(data.title) };
    if (id) await store.update("treasure_stages", { id }, row);
    else await store.insert("treasure_stages", { answer_hash: null, ...row });
    await writeAuditLog(id ? "treasure.update" : "treasure.create", { type: "treasure_stage", id: id ?? undefined }, {
      stage: data.stage_number,
      answer_changed: Boolean(answer) || clear_answer,
    });
    refreshPrivate();
    return id ? `Stage ${data.stage_number} saved.` : `Stage ${data.stage_number} added.`;
  });
}

export async function deleteStage(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const { id } = parse(z.object({ id: z.uuid() }), fd);
    await store.remove("treasure_stages", { id });
    await writeAuditLog("treasure.delete", { type: "treasure_stage", id });
    refreshPrivate();
    return "Stage deleted.";
  });
}

export async function resetTreasureProgress(_prev: ActionState, fd: FormData): Promise<ActionState> {
  void fd;
  return run(async () => {
    const store = await adminStore();
    await store.upsert("private_progress", { key: "treasure", value: { completed: [] } }, "key");
    await writeAuditLog("treasure.reset", { type: "private_progress", id: "treasure" });
    refreshPrivate();
    return "Treasure hunt progress reset.";
  });
}

/* ───────────────────────────── gifts ───────────────────────────── */

const giftSchema = z.object({
  id: z.uuid(),
  title: req("Title", 120),
  teaser: opt("Teaser", 160),
  message: req("Message", 2500),
  image_path: media("gifts"),
  unlock_requirement: z.enum(["none", "treasure_complete"]),
});

export async function saveGift(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const { id, ...data } = parse(giftSchema, fd);
    const [old] = await store.select("mystery_gifts", { eq: { id }, limit: 1 });
    if (!old) throw new ValidationError("That gift no longer exists.");
    await store.update("mystery_gifts", { id }, { ...data, is_placeholder: isPlaceholderText(data.message) || isPlaceholderText(data.title) });
    await dropOld("private-media", old.image_path, data.image_path);
    await writeAuditLog("gift.update", { type: "mystery_gift", id });
    refreshPrivate();
    return `Gift ${old.gift_number} saved.`;
  });
}

/* ───────────────────────────── finale ───────────────────────────── */

const finaleSchema = z.object({
  final_message: req("Final letter", 6000),
  photo_path: media("finale"),
  photo_caption: opt("Photo caption", 120),
  video_path: media("finale"),
  surprise_title: req("Surprise title", 150),
  surprise_message: req("Surprise message", 2500),
  reveal_date: dateField,
});

export async function saveFinale(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    const store = await adminStore();
    const data = parse(finaleSchema, fd);
    const old = await readSetting(store, "finale_media");
    await writeSetting(store, "final_birthday_message", { text: data.final_message });
    await writeSetting(store, "finale_media", {
      photo_path: data.photo_path,
      video_path: data.video_path,
      photo_caption: data.photo_caption,
    });
    await writeSetting(store, "final_surprise", {
      title: data.surprise_title,
      message: data.surprise_message,
      reveal_date: data.reveal_date,
    });
    await dropOld("private-media", old.photo_path, data.photo_path);
    await dropOld("private-media", old.video_path, data.video_path);
    await writeAuditLog("finale.update", { type: "site_settings", id: "finale" });
    refreshPrivate();
    return "Finale saved.";
  });
}
