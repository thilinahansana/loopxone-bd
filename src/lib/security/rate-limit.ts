import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { getServiceClient } from "@/lib/supabase/server";

export type RateLimitRule = {
  /** Logical bucket, e.g. "private-login". */
  name: string;
  limit: number;
  windowSeconds: number;
};

export const RATE_LIMITS = {
  privateLogin: { name: "private-login", limit: 5, windowSeconds: 15 * 60 },
  adminLogin: { name: "admin-login", limit: 5, windowSeconds: 15 * 60 },
  wishSubmit: { name: "wish-submit", limit: 3, windowSeconds: 60 * 60 },
  heartReact: { name: "heart-react", limit: 60, windowSeconds: 60 * 60 },
  treasureAnswer: { name: "treasure-answer", limit: 40, windowSeconds: 10 * 60 },
  wishPhoto: { name: "wish-photo", limit: 5, windowSeconds: 60 * 60 },
} satisfies Record<string, RateLimitRule>;

/** Best-effort client IP from the proxy headers Vercel and Cloudflare set. */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("cf-connecting-ip") ??
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

/** IPs are hashed before storage so the database never holds raw addresses. */
function fingerprint(rule: RateLimitRule, ip: string): string {
  const salt = process.env.SESSION_SECRET ?? "local-dev";
  return `${rule.name}:${createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32)}`;
}

// In-memory fallback, used in local development or if the database is unavailable.
// On serverless hosting each instance has its own memory, which is why the
// Supabase-backed limiter is preferred whenever it is configured.
const memory = new Map<string, number[]>();

function memoryLimit(key: string, rule: RateLimitRule): boolean {
  const now = Date.now();
  const windowStart = now - rule.windowSeconds * 1000;
  const hits = (memory.get(key) ?? []).filter((t) => t > windowStart);
  if (hits.length >= rule.limit) {
    memory.set(key, hits);
    return false;
  }
  hits.push(now);
  memory.set(key, hits);
  if (memory.size > 5000) {
    for (const [k, v] of memory) {
      if (v.every((t) => t <= windowStart)) memory.delete(k);
    }
  }
  return true;
}

/** Records an attempt and returns whether it is allowed. */
export async function checkRateLimit(rule: RateLimitRule): Promise<boolean> {
  const key = fingerprint(rule, await getClientIp());
  const supabase = getServiceClient();
  if (supabase) {
    const { data, error } = await supabase.rpc("check_rate_limit", {
      p_key: key,
      p_limit: rule.limit,
      p_window_seconds: rule.windowSeconds,
    });
    if (!error && typeof data === "boolean") return data;
    console.error("[rate-limit] database limiter unavailable, using memory", error?.message);
  }
  return memoryLimit(key, rule);
}
