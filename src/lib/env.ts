import "server-only";

/**
 * Server-only environment access. Never import this from a client component:
 * the `server-only` import makes the build fail if that happens.
 */

function read(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export const env = {
  get sessionSecret() {
    return read("SESSION_SECRET");
  },
  get privatePasswordHash() {
    return read("PRIVATE_PASSWORD_HASH");
  },
  get adminPasswordHash() {
    return read("ADMIN_PASSWORD_HASH");
  },
  get supabaseUrl() {
    return read("NEXT_PUBLIC_SUPABASE_URL");
  },
  get supabaseAnonKey() {
    return read("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  },
  get supabaseServiceRoleKey() {
    return read("SUPABASE_SERVICE_ROLE_KEY");
  },
  get privateBucket() {
    return read("SUPABASE_PRIVATE_BUCKET") ?? "private-media";
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
};

export function isSupabaseConfigured(): boolean {
  return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
}
