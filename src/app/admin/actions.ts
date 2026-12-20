"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { env } from "@/lib/env";
import { assertSession } from "@/lib/auth/guards";
import { verifyPassword } from "@/lib/auth/password";
import { createSessionToken, SESSION_COOKIES, sessionCookieOptions } from "@/lib/auth/session";
import { writeAuditLog } from "@/lib/data/admin";
import { checkRateLimit, RATE_LIMITS } from "@/lib/security/rate-limit";
import { getStore } from "@/lib/store";
import { removeObjects } from "@/lib/storage";
import { passwordSchema, type AuthFormState } from "@/lib/validation/auth";

export async function adminLogin(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = passwordSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) return { status: "error", message: "Please enter the admin password." };

  if (!env.adminPasswordHash || !env.sessionSecret) {
    console.error("[admin] ADMIN_PASSWORD_HASH or SESSION_SECRET is not configured");
    return { status: "error", message: "Admin access is not configured on the server." };
  }
  if (!(await checkRateLimit(RATE_LIMITS.adminLogin))) {
    return { status: "error", message: "Too many attempts. Try again in 15 minutes." };
  }
  if (!(await verifyPassword(parsed.data.password, env.adminPasswordHash))) {
    await writeAuditLog("admin.login_failed", { type: "session" });
    return { status: "error", message: "Incorrect password." };
  }

  const store = await cookies();
  store.set(SESSION_COOKIES.admin, await createSessionToken("admin"), sessionCookieOptions("admin"));
  await writeAuditLog("admin.login", { type: "session" });
  redirect("/admin");
}

export async function adminLogout(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIES.admin);
  redirect("/admin/login");
}

const moderationSchema = z.object({
  id: z.uuid(),
  action: z.enum(["approve", "reject", "feature", "unfeature", "delete"]),
});

export type ModerationResult = { ok: boolean; message?: string };

export async function moderateWish(formData: FormData): Promise<ModerationResult> {
  await assertSession("admin");

  const parsed = moderationSchema.safeParse({ id: formData.get("id"), action: formData.get("action") });
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  const store = getStore("service");
  if (!store) return { ok: false, message: "No database is configured." };

  const { id, action } = parsed.data;
  try {
    if (action === "delete") {
      const [row] = await store.select("public_wishes", { eq: { id }, limit: 1 });
      await store.remove("public_wishes", { id });
      if (row?.avatar_url?.startsWith("upload:")) {
        await removeObjects("private-media", [row.avatar_url.slice(7)]).catch(() => undefined);
      }
    } else {
      await store.update(
        "public_wishes",
        { id },
        action === "approve"
          ? { status: "approved" }
          : action === "reject"
            ? { status: "rejected", is_featured: false }
            : action === "feature"
              ? { is_featured: true, status: "approved" }
              : { is_featured: false },
      );
    }
  } catch {
    return { ok: false, message: "Could not update the wish." };
  }

  await writeAuditLog(`wish.${action}`, { type: "public_wish", id });
  revalidatePath("/admin", "layout");
  revalidatePath("/birthday", "layout");
  return { ok: true };
}
