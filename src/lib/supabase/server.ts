import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/**
 * Service-role client. Bypasses Row Level Security, so it is only ever used
 * on the server after an explicit authorization check (private session,
 * admin session, or a narrowly-scoped public query).
 * The service-role key never reaches the browser.
 */
let serviceClient: SupabaseClient | null = null;

export function getServiceClient(): SupabaseClient | null {
  const url = env.supabaseUrl;
  const key = env.supabaseServiceRoleKey;
  if (!url || !key) return null;
  if (!serviceClient) {
    serviceClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return serviceClient;
}

/**
 * Anonymous client for public reads. Subject to RLS: it can only read
 * approved wishes and public gallery rows.
 */
let anonClient: SupabaseClient | null = null;

export function getPublicClient(): SupabaseClient | null {
  const url = env.supabaseUrl;
  const key = env.supabaseAnonKey;
  if (!url || !key) return null;
  if (!anonClient) {
    anonClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return anonClient;
}
