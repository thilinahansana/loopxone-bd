"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { env } from "@/lib/env";
import { assertSession } from "@/lib/auth/guards";
import { verifyPassword } from "@/lib/auth/password";
import { createSessionToken, SESSION_COOKIES, sessionCookieOptions } from "@/lib/auth/session";
import { getPlaylist, readTreasureProgress, type Track, type TreasureReward } from "@/lib/data/private";
import { checkRateLimit, RATE_LIMITS } from "@/lib/security/rate-limit";
import { requireStore } from "@/lib/store";
import { privateMediaUrl } from "@/lib/storage/media-types";
import { hashAnswer } from "@/lib/treasure";
import { passwordSchema, type AuthFormState } from "@/lib/validation/auth";

// ───────────── Entrance ─────────────

export async function unlockPrivateWorld(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = passwordSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message };
  }

  if (!env.privatePasswordHash || !env.sessionSecret) {
    console.error("[private] PRIVATE_PASSWORD_HASH or SESSION_SECRET is not configured");
    return { status: "error", message: "This little universe isn’t ready yet. Please try again later." };
  }

  if (!(await checkRateLimit(RATE_LIMITS.privateLogin))) {
    return { status: "error", message: "Too many tries, my love. Take a breath and try again in a few minutes." };
  }

  const ok = await verifyPassword(parsed.data.password, env.privatePasswordHash);
  if (!ok) {
    return { status: "error", message: "That’s not quite it. Think of us, and try again." };
  }

  const store = await cookies();
  store.set(SESSION_COOKIES.private, await createSessionToken("private"), sessionCookieOptions("private"));
  return { status: "success" };
}

export async function lockPrivateWorld(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIES.private);
  redirect("/private");
}

// ───────────── Music ─────────────

/** Loaded lazily by the persistent player after she enters. */
export async function loadPlaylist(): Promise<Track[]> {
  return getPlaylist();
}

// ───────────── Reasons ─────────────

export async function toggleFavoriteReason(number: number, favorite: boolean): Promise<{ ok: boolean }> {
  await assertSession("private");
  const parsed = z.object({ number: z.int().min(1).max(365), favorite: z.boolean() }).safeParse({ number, favorite });
  if (!parsed.success) return { ok: false };
  const store = requireStore();
  await store.update("love_reasons", { number: parsed.data.number }, { is_favorite: parsed.data.favorite });
  return { ok: true };
}

// ───────────── Treasure hunt ─────────────

export type AnswerResult =
  | { status: "correct"; reward: TreasureReward; finished: boolean }
  | { status: "incorrect"; message: string }
  | { status: "error"; message: string };

const answerSchema = z.object({
  stage: z.int().min(1).max(20),
  answer: z.string().trim().min(1, "Write your answer first.").max(200),
});

export async function submitTreasureAnswer(stage: number, answer: string): Promise<AnswerResult> {
  await assertSession("private");
  const parsed = answerSchema.safeParse({ stage, answer });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Invalid answer." };

  if (!(await checkRateLimit(RATE_LIMITS.treasureAnswer))) {
    return { status: "error", message: "So many guesses! Rest a moment and try again soon." };
  }

  const store = requireStore();
  const [stages, progress, memories] = await Promise.all([
    store.select("treasure_stages", { order: [{ column: "stage_number" }] }),
    readTreasureProgress(store),
    store.select("private_memories"),
  ]);

  // Only the first unfinished stage can be answered: no skipping ahead.
  const current = stages.find((s) => !progress.completed.includes(s.stage_number));
  if (!current || current.stage_number !== parsed.data.stage) {
    return { status: "error", message: "This clue isn’t open yet." };
  }

  // A stage whose answer hasn't been configured yet accepts any answer (placeholder mode).
  const correct = !current.answer_hash || hashAnswer(parsed.data.answer) === current.answer_hash;
  if (!correct) {
    return { status: "incorrect", message: "Not quite, my love. Read the clue again." };
  }

  const completed = [...progress.completed, current.stage_number];
  await store.upsert("private_progress", { key: "treasure", value: { completed } }, "key");

  const memory = memories.find((m) => m.id === current.reward_memory_id);
  revalidatePath("/private/treasure-hunt");
  revalidatePath("/private/gifts");
  return {
    status: "correct",
    finished: stages.every((s) => completed.includes(s.stage_number)),
    reward: {
      stage: current.stage_number,
      title: current.title,
      message: current.reward_message,
      memory: memory
        ? {
            id: memory.id,
            title: memory.title,
            description: memory.description,
            imageUrl: privateMediaUrl(memory.image_path),
            date: memory.memory_date,
            milestone: memory.is_milestone,
            placeholder: memory.is_placeholder,
          }
        : null,
    },
  };
}
