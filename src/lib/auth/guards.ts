import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIES, verifySessionToken, type SessionScope } from "@/lib/auth/session";

/**
 * Server-side authorization. Middleware is the first gate; these guards are
 * the second, so a page or action is never protected by middleware alone.
 */
export async function hasSession(scope: SessionScope): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIES[scope])?.value, scope);
}

/** For pages: redirects to the matching entrance when there is no session. */
export async function requirePrivateSession(): Promise<void> {
  if (!(await hasSession("private"))) redirect("/private");
}

export async function requireAdminSession(): Promise<void> {
  if (!(await hasSession("admin"))) redirect("/admin/login");
}

/** For server actions and route handlers: throws instead of redirecting. */
export async function assertSession(scope: SessionScope): Promise<void> {
  if (!(await hasSession(scope))) {
    throw new Error("Unauthorized");
  }
}
