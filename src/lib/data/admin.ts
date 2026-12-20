import "server-only";
import { headers } from "next/headers";
import { assertSession } from "@/lib/auth/guards";
import { readSetting, SETTING_DEFAULTS, type SettingsMap } from "@/lib/data/settings";
import { getStore, type Store } from "@/lib/store";
import { storageMode } from "@/lib/storage";
import { privateMediaUrl } from "@/lib/storage/media-types";
import type { AuditLogRow, TableName, Tables, WishRow } from "@/lib/store/types";
import type { AdminWish, WishStatus } from "@/types/content";

/**
 * Admin data access. Every function re-checks the admin session itself,
 * so it stays safe even if a new page forgets its guard.
 */

export type DashboardStats = {
  configured: boolean;
  backend: "supabase" | "local" | "none";
  wishes: { total: number; pending: number; approved: number; rejected: number; featured: number; hearts: number };
  privateContent: { label: string; href: string; count: number; placeholders: number }[];
  treasureCompleted: number;
};

async function adminStore(): Promise<Store | null> {
  await assertSession("admin");
  return getStore("service");
}

export async function getAdminStore(): Promise<Store | null> {
  return adminStore();
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const store = await adminStore();
  const empty: DashboardStats = {
    configured: false,
    backend: "none",
    wishes: { total: 0, pending: 0, approved: 0, rejected: 0, featured: 0, hearts: 0 },
    privateContent: [],
    treasureCompleted: 0,
  };
  if (!store) return empty;

  try {
    const [wishes, letter, letterPh, memories, memoriesPh, reasonsPh, tracks, tracksPh, stages, stagesPh, gifts, giftsPh, progress] =
      await Promise.all([
        store.select("public_wishes", { columns: "status,is_featured,hearts" }),
        store.count("private_letter"),
        store.count("private_letter", { is_placeholder: true }),
        store.count("private_memories"),
        store.count("private_memories", { is_placeholder: true }),
        store.count("love_reasons", { is_placeholder: true }),
        store.count("music_tracks"),
        store.count("music_tracks", { is_placeholder: true }),
        store.count("treasure_stages"),
        store.count("treasure_stages", { is_placeholder: true }),
        store.count("mystery_gifts"),
        store.count("mystery_gifts", { is_placeholder: true }),
        store.select("private_progress", { eq: { key: "treasure" }, limit: 1 }),
      ]);

    const count = (s: WishStatus) => wishes.filter((w) => w.status === s).length;
    const completed = (progress[0]?.value as { completed?: unknown } | undefined)?.completed;

    return {
      configured: true,
      backend: storageMode() === "supabase" ? "supabase" : "local",
      wishes: {
        total: wishes.length,
        pending: count("pending"),
        approved: count("approved"),
        rejected: count("rejected"),
        featured: wishes.filter((w) => w.is_featured).length,
        hearts: wishes.reduce((sum, w) => sum + (w.hearts ?? 0), 0),
      },
      privateContent: [
        { label: "Love letter sections", href: "/admin/letter", count: letter, placeholders: letterPh },
        { label: "Memories", href: "/admin/memories", count: memories, placeholders: memoriesPh },
        { label: "Love reasons", href: "/admin/reasons", count: 365, placeholders: reasonsPh },
        { label: "Music tracks", href: "/admin/music", count: tracks, placeholders: tracksPh },
        { label: "Treasure stages", href: "/admin/treasure", count: stages, placeholders: stagesPh },
        { label: "Mystery gifts", href: "/admin/gifts", count: gifts, placeholders: giftsPh },
      ],
      treasureCompleted: Array.isArray(completed) ? completed.length : 0,
    };
  } catch {
    return { ...empty, configured: true, backend: storageMode() === "supabase" ? "supabase" : "local" };
  }
}

function toAdminWish(row: WishRow): AdminWish {
  return {
    id: row.id,
    name: row.name,
    relationship: row.relationship,
    message: row.message,
    avatar: row.avatar_url?.startsWith("upload:") ? `/api/media/wish-avatar/${row.id}` : row.avatar_url,
    location: row.location,
    status: row.status,
    isFeatured: row.is_featured,
    hearts: row.hearts ?? 0,
    createdAt: row.created_at,
  };
}

export async function listWishesForAdmin(
  status: WishStatus | "all" = "pending",
  page = 1,
  search = "",
): Promise<{ wishes: AdminWish[]; total: number; pageSize: number }> {
  const store = await adminStore();
  const pageSize = 24;
  if (!store) return { wishes: [], total: 0, pageSize };
  try {
    const { rows, total } = await store.selectPage("public_wishes", {
      eq: status === "all" ? undefined : { status },
      contains: search ? { column: "name", value: search } : undefined,
      order: [{ column: "created_at", ascending: false }],
      limit: pageSize,
      offset: (Math.max(1, page) - 1) * pageSize,
    });
    return { wishes: rows.map(toAdminWish), total, pageSize };
  } catch {
    return { wishes: [], total: 0, pageSize };
  }
}

/** Ordered list of any content table, for the editors. */
export async function listForAdmin<T extends TableName>(
  table: T,
  order: { column: string; ascending?: boolean }[] = [{ column: "sort_order" }],
): Promise<Tables[T][]> {
  const store = await adminStore();
  if (!store) return [];
  return store.select(table, { order: order.map((o) => ({ column: o.column, ascending: o.ascending ?? true })) });
}

export async function readSettingForAdmin<K extends keyof SettingsMap>(key: K): Promise<SettingsMap[K]> {
  const store = await adminStore();
  if (!store) return SETTING_DEFAULTS[key];
  return readSetting(store, key);
}

export async function listAuditLogs(page = 1): Promise<{ rows: AuditLogRow[]; total: number; pageSize: number }> {
  const store = await adminStore();
  const pageSize = 50;
  if (!store) return { rows: [], total: 0, pageSize };
  try {
    const res = await store.selectPage("admin_audit_logs", {
      order: [{ column: "created_at", ascending: false }],
      limit: pageSize,
      offset: (Math.max(1, page) - 1) * pageSize,
    });
    return { ...res, pageSize };
  } catch {
    return { rows: [], total: 0, pageSize };
  }
}

/** Preview URL for an uploaded file (private files go through the authenticated route). */
export function adminMediaUrl(bucket: "private-media", path: string | null): string | null {
  if (!path) return null;
  return privateMediaUrl(path);
}

/** Records an admin action. Failures are logged but never block the action. */
export async function writeAuditLog(action: string, target: { type: string; id?: string }, details?: Record<string, unknown>) {
  const store = getStore("service");
  if (!store) return;
  try {
    const h = await headers();
    await store.insert("admin_audit_logs", {
      action,
      target_type: target.type,
      target_id: target.id ?? null,
      details: details ?? {},
      user_agent: h.get("user-agent")?.slice(0, 300) ?? null,
    });
  } catch {
    console.error("[audit] failed to write audit log");
  }
}
