"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStore } from "@/lib/store";
import { putObject, storageMode } from "@/lib/storage";
import { sniffImage, toSafeAvatar } from "@/lib/security/images";
import { checkRateLimit, RATE_LIMITS } from "@/lib/security/rate-limit";
import { wishSchema, type WishFormState, type WishInput } from "@/lib/validation/wish";

const MIN_FILL_TIME_MS = 2500;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

/**
 * Public wish submission. Wishes are always stored as `pending` and only
 * appear on the wall after the admin approves them.
 */
export async function submitWish(formData: FormData): Promise<WishFormState> {
  // Bot traps: a hidden field humans never fill, and a minimum fill time.
  const honeypot = formData.get("website");
  const startedAt = Number(formData.get("startedAt"));
  if (
    (typeof honeypot === "string" && honeypot.length > 0) ||
    !Number.isFinite(startedAt) ||
    Date.now() - startedAt < MIN_FILL_TIME_MS
  ) {
    // Pretend it worked so automated tools learn nothing.
    return { status: "success" };
  }

  const parsed = wishSchema.safeParse({
    name: formData.get("name") ?? "",
    relationship: formData.get("relationship") ?? "",
    location: formData.get("location") ?? "",
    message: formData.get("message") ?? "",
    avatar: formData.get("avatar") || undefined,
  });
  if (!parsed.success) {
    const fieldErrors: WishFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof WishInput | undefined;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors };
  }

  const photo = formData.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (hasPhoto && photo.size > MAX_PHOTO_BYTES) {
    return { status: "error", message: "That photo is too large. Please choose one under 3 MB." };
  }

  const store = getStore("service");
  if (!store) {
    return { status: "error", message: "The wish wall isn’t open yet. Please come back a little later." };
  }

  if (!(await checkRateLimit(RATE_LIMITS.wishSubmit))) {
    return { status: "error", message: "You’ve sent several wishes already. Thank you! Please try again in a little while." };
  }

  let avatarUrl: string | null = parsed.data.avatar ? `preset:${parsed.data.avatar}` : null;

  if (hasPhoto) {
    if (storageMode() === "none") {
      return { status: "error", message: "Photo uploads aren’t available right now. Please pick an avatar instead." };
    }
    if (!(await checkRateLimit(RATE_LIMITS.wishPhoto))) {
      return { status: "error", message: "Too many photo uploads. Please pick an avatar instead." };
    }
    const bytes = new Uint8Array(await photo.arrayBuffer());
    if (!sniffImage(bytes)) {
      return { status: "error", message: "Please upload a JPEG, PNG or WebP photo." };
    }
    try {
      const safe = await toSafeAvatar(bytes);
      const path = `wish-avatars/${randomUUID()}.webp`;
      // Stored privately: served only once the wish is approved.
      await putObject("private-media", path, safe, "image/webp");
      avatarUrl = `upload:${path}`;
    } catch (error) {
      console.error("[wishes] photo processing failed", error);
      return { status: "error", message: "We couldn’t read that photo. Please try a different one." };
    }
  }

  const { name, relationship, location, message } = parsed.data;
  try {
    await store.insert("public_wishes", {
      name,
      relationship: relationship ?? null,
      location: location ?? null,
      message,
      avatar_url: avatarUrl,
      status: "pending",
      is_featured: false,
    });
  } catch {
    return { status: "error", message: "Something went wrong while sending your wish. Please try again." };
  }
  return { status: "success" };
}

/** Adds one heart to an approved wish. Rate-limited per visitor. */
export async function heartWish(id: string): Promise<{ ok: boolean; hearts?: number }> {
  if (!z.uuid().safeParse(id).success) return { ok: false };
  if (!(await checkRateLimit(RATE_LIMITS.heartReact))) return { ok: false };
  const store = getStore("service");
  if (!store) return { ok: false };
  try {
    const hearts = await store.addHeart(id);
    if (hearts === null) return { ok: false };
    revalidatePath("/birthday");
    return { ok: true, hearts };
  } catch {
    return { ok: false };
  }
}
