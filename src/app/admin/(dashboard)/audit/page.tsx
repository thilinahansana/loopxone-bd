import type { Metadata } from "next";
import Link from "next/link";
import { AdminPage } from "@/components/admin/AdminPage";
import { getAdminStore, listAuditLogs } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin · Audit log" };

const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" });

export default async function AdminAudit({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number.parseInt((await searchParams).page ?? "1", 10) || 1);
  const [store, { rows, total, pageSize }] = await Promise.all([getAdminStore(), listAuditLogs(page)]);
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <AdminPage title="Audit log" configured={Boolean(store)} description="Every admin sign-in and change, newest first (Sri Lanka time).">
      {rows.length === 0 ? (
        <p className="text-sm text-ivory/45">Nothing recorded yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/5">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="bg-white/[0.03] text-xs text-ivory/50">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">When</th>
                <th scope="col" className="px-4 py-3 font-semibold">Action</th>
                <th scope="col" className="px-4 py-3 font-semibold">Target</th>
                <th scope="col" className="px-4 py-3 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 whitespace-nowrap text-ivory/60">{fmt.format(new Date(r.created_at))}</td>
                  <td className={`px-4 py-3 font-mono text-xs ${r.action.endsWith("failed") ? "text-rose-300" : "text-gold"}`}>{r.action}</td>
                  <td className="px-4 py-3 text-xs text-ivory/60">
                    {r.target_type}
                    {r.target_id && <span className="block font-mono text-ivory/35">{r.target_id.slice(0, 18)}</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ivory/45">
                    {r.details && Object.keys(r.details).length ? JSON.stringify(r.details) : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link href={`/admin/audit?page=${page - 1}`} className="rounded-full border border-white/10 px-4 py-2">Newer</Link>}
          <span className="text-ivory/50">Page {page} of {pages}</span>
          {page < pages && <Link href={`/admin/audit?page=${page + 1}`} className="rounded-full border border-white/10 px-4 py-2">Older</Link>}
        </nav>
      )}
    </AdminPage>
  );
}
