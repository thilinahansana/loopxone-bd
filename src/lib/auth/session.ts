/**
 * Signed, expiring session tokens (HS256 JWT via `jose`).
 *
 * This module is Edge-compatible so the middleware can verify sessions,
 * and it is also used by server components and server actions.
 * It must never be imported by client components.
 */
import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";

export type SessionScope = "private" | "admin";

export const SESSION_COOKIES: Record<SessionScope, string> = {
  private: "sudu_private_session",
  admin: "sudu_admin_session",
};

export const SESSION_TTL_SECONDS: Record<SessionScope, number> = {
  private: 60 * 60 * 24 * 14, // 14 days: she should not have to log in every visit
  admin: 60 * 60 * 8, // 8 hours
};

const ISSUER = "a-world-made-for-sudu";

function getKey(): Uint8Array | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(scope: SessionScope): Promise<string> {
  const key = getKey();
  if (!key) {
    throw new Error("SESSION_SECRET is missing or shorter than 32 characters.");
  }
  return new SignJWT({ scope })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(ISSUER)
    .setAudience(scope)
    .setSubject(scope === "admin" ? "admin" : "sudu")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS[scope]}s`)
    .sign(key);
}

/** Returns true only for a valid, unexpired token issued for this exact scope. */
export async function verifySessionToken(
  token: string | undefined,
  scope: SessionScope,
): Promise<boolean> {
  if (!token) return false;
  const key = getKey();
  if (!key) return false;
  try {
    const { payload } = await jwtVerify(token, key, {
      issuer: ISSUER,
      audience: scope,
      algorithms: ["HS256"],
    });
    return payload.scope === scope;
  } catch {
    return false;
  }
}

export function sessionCookieOptions(scope: SessionScope) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS[scope],
  };
}
