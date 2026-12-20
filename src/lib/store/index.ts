import "server-only";
import { env } from "@/lib/env";
import { getPublicClient, getServiceClient } from "@/lib/supabase/server";
import { createFileStore } from "@/lib/store/file-store";
import { createSupabaseStore } from "@/lib/store/supabase-store";
import type { Store } from "@/lib/store/store";

export { StoreError } from "@/lib/store/store";
export type { Store, Query } from "@/lib/store/store";

/** True when the local JSON store may be used (development, or explicitly allowed). */
export function fileStoreAllowed(): boolean {
  return !env.isProduction || process.env.LOCAL_FILE_STORE === "true";
}

let fileStore: Store | null = null;

/**
 * Returns the data store, or null when nothing is configured.
 *
 * - "service": full access. Only call after an authorization check
 *   (private session, admin session) or for a narrowly-scoped public write.
 * - "public": Supabase anon key, so Row Level Security limits it to
 *   approved wishes, public gallery images and public settings.
 */
export function getStore(role: "service" | "public" = "service"): Store | null {
  const client = role === "public" ? getPublicClient() : getServiceClient();
  if (client) return createSupabaseStore(client);
  if (env.supabaseUrl) return null; // Supabase partly configured: fail closed.
  if (!fileStoreAllowed()) return null;
  fileStore ??= createFileStore();
  return fileStore;
}

export function requireStore(role: "service" | "public" = "service"): Store {
  const store = getStore(role);
  if (!store) throw new Error("No database is configured. Add the Supabase environment variables.");
  return store;
}
