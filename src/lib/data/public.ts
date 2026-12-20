import "server-only";
import { getStore, StoreError } from "@/lib/store";
import type { WishRow } from "@/lib/store/types";
import { defaultDedication } from "@/data/public-content";
import type { Dedication, PublicWish } from "@/types/content";

/**
 * Public data access. Reads use the "public" store role (Supabase anon key,
 * limited by Row Level Security) AND explicit filters, and only map public
 * columns. Nothing here touches private tables.
 */

const WISH_COLUMNS = "id,name,relationship,message,avatar_url,location,is_featured,hearts,created_at";

export function toPublicWish(row: Pick<WishRow, "id" | "name" | "relationship" | "message" | "avatar_url" | "location" | "is_featured" | "hearts" | "created_at">): PublicWish {
  const avatar = row.avatar_url?.startsWith("upload:") ? `/api/media/wish-avatar/${row.id}` : row.avatar_url;
  return {
    id: row.id,
    name: row.name,
    relationship: row.relationship,
    message: row.message,
    avatar,
    location: row.location,
    isFeatured: row.is_featured,
    hearts: row.hearts ?? 0,
    createdAt: row.created_at,
  };
}

export type WishPage = {
  wishes: PublicWish[];
  total: number;
  page: number;
  pageCount: number;
  configured: boolean;
};

export async function getApprovedWishes({
  query,
  page = 1,
  pageSize = 12,
}: {
  query?: string;
  page?: number;
  pageSize?: number;
}): Promise<WishPage> {
  const store = getStore("public");
  if (!store) return { wishes: [], total: 0, page: 1, pageCount: 1, configured: false };
  const safePage = Math.max(1, Math.floor(page));
  try {
    const { rows, total } = await store.selectPage("public_wishes", {
      columns: WISH_COLUMNS,
      eq: { status: "approved" },
      contains: query ? { column: "name", value: query.trim().slice(0, 60) } : undefined,
      order: [
        { column: "is_featured", ascending: false },
        { column: "created_at", ascending: false },
      ],
      limit: pageSize,
      offset: (safePage - 1) * pageSize,
    });
    return {
      wishes: rows.map(toPublicWish),
      total,
      page: safePage,
      pageCount: Math.max(1, Math.ceil(total / pageSize)),
      configured: true,
    };
  } catch (error) {
    if (!(error instanceof StoreError)) throw error;
    return { wishes: [], total: 0, page: safePage, pageCount: 1, configured: true };
  }
}

export async function getFeaturedWishes(limit = 3): Promise<PublicWish[]> {
  const store = getStore("public");
  if (!store) return [];
  try {
    const rows = await store.select("public_wishes", {
      columns: WISH_COLUMNS,
      eq: { status: "approved" },
      order: [
        { column: "is_featured", ascending: false },
        { column: "created_at", ascending: false },
      ],
      limit,
    });
    return rows.map(toPublicWish);
  } catch {
    return [];
  }
}

export async function getDedication(): Promise<Dedication> {
  const store = getStore("public");
  if (!store) return defaultDedication;
  try {
    const [row] = await store.select("site_settings", { eq: { key: "public_dedication", is_public: true }, limit: 1 });
    const value = (row?.value ?? null) as Partial<Dedication> | null;
    if (!value) return defaultDedication;
    return {
      title: typeof value.title === "string" && value.title ? value.title : defaultDedication.title,
      paragraphs:
        Array.isArray(value.paragraphs) && value.paragraphs.length
          ? value.paragraphs.filter((p): p is string => typeof p === "string")
          : defaultDedication.paragraphs,
      signature: typeof value.signature === "string" ? value.signature : defaultDedication.signature,
    };
  } catch {
    return defaultDedication;
  }
}
