import type { Metadata } from "next";
import Link from "next/link";
import { Inbox, Search } from "lucide-react";
import { AdminPage } from "@/components/admin/AdminPage";
import { WishModerationCard } from "@/components/admin/WishModerationCard";
import { getAdminStore, listWishesForAdmin } from "@/lib/data/admin";
import type { WishStatus } from "@/types/content";

export const metadata: Metadata = { title: "Admin · Wishes" };

const filters: { value: WishStatus | "all"; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
];

export default async function AdminWishes({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const status = filters.find((f) => f.value === params.status)?.value ?? "pending";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const q = (params.q ?? "").slice(0, 60);
  const [store, { wishes, total, pageSize }] = await Promise.all([getAdminStore(), listWishesForAdmin(status, page, q)]);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: Record<string, string | number>) => {
    const sp = new URLSearchParams({ status, ...(q ? { q } : {}), ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, String(v)])) });
    return `/admin/wishes?${sp}`;
  };

  return (
    <AdminPage
      title="Birthday wishes"
      configured={Boolean(store)}
      description="New wishes wait here until you approve them. Featured wishes appear on the birthday homepage."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Filter wishes" className="flex flex-wrap gap-1 rounded-full bg-white/5 p-1">
          {filters.map((f) => (
            <Link
              key={f.value}
              href={`/admin/wishes?status=${f.value}`}
              aria-current={status === f.value ? "page" : undefined}
              className={`inline-flex min-h-9 items-center rounded-full px-4 text-xs font-semibold transition ${
                status === f.value ? "bg-gold text-burgundy" : "text-ivory/60 hover:text-ivory"
              }`}
            >
              {f.label}
            </Link>
          ))}
        </nav>
        <form className="flex items-center gap-2" role="search">
          <input type="hidden" name="status" value={status} />
          <label htmlFor="wish-q" className="sr-only">Search by name</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ivory/35" aria-hidden />
            <input id="wish-q" name="q" defaultValue={q} placeholder="Search by name" className="admin-input w-56 pl-9" />
          </div>
        </form>
      </div>

      <p className="mt-4 text-xs text-ivory/40">{total} {total === 1 ? "wish" : "wishes"}</p>

      {wishes.length > 0 ? (
        <div className="mt-3 grid gap-4 xl:grid-cols-2">
          {wishes.map((wish) => (
            <WishModerationCard key={wish.id} wish={wish} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-white/10 p-10 text-center text-ivory/50">
          <Inbox className="mx-auto size-6" aria-hidden />
          <p className="mt-3 text-sm">No {status === "all" ? "" : status} wishes{q ? ` matching “${q}”` : ""}.</p>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={href({ page: page - 1 })} className="rounded-full border border-white/10 px-4 py-2 hover:border-gold/40">Previous</Link>}
          <span className="text-ivory/50">Page {page} of {pages}</span>
          {page < pages && <Link href={href({ page: page + 1 })} className="rounded-full border border-white/10 px-4 py-2 hover:border-gold/40">Next</Link>}
        </nav>
      )}
    </AdminPage>
  );
}
