"use client";

import { useMemo, useState } from "react";
import { Pencil, Search, X } from "lucide-react";
import { saveReason } from "@/app/admin/content-actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { REASON_CATEGORIES, REASON_CATEGORY_LABELS, type ReasonRow } from "@/lib/store/types";

const PAGE = 40;

export function ReasonsEditor({ rows }: { rows: Pick<ReasonRow, "number" | "category" | "reason" | "is_placeholder" | "updated_at">[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "placeholder" | "written">("all");
  const [category, setCategory] = useState<string>("");
  const [limit, setLimit] = useState(PAGE);
  const [editing, setEditing] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "placeholder" && !r.is_placeholder) return false;
      if (filter === "written" && r.is_placeholder) return false;
      if (category && r.category !== category) return false;
      if (q && String(r.number) !== q && !r.reason.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, query, filter, category]);

  const written = rows.filter((r) => !r.is_placeholder).length;

  return (
    <div>
      <div className="mb-3 h-2 overflow-hidden rounded-full bg-white/5" aria-hidden>
        <div className="h-full bg-gradient-to-r from-[#a8834f] to-[#e3c99a]" style={{ width: `${(written / 365) * 100}%` }} />
      </div>
      <p className="text-sm text-ivory/60">
        <strong className="text-ivory">{written}</strong> of 365 reasons written.
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ivory/35" aria-hidden />
          <label htmlFor="reason-q" className="sr-only">Search reasons</label>
          <input id="reason-q" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }} placeholder="Search or #number" className="admin-input w-56 pl-9" />
        </div>
        <label className="sr-only" htmlFor="reason-filter">Status</label>
        <select id="reason-filter" value={filter} onChange={(e) => { setFilter(e.target.value as typeof filter); setLimit(PAGE); }} className="admin-input w-auto">
          <option value="all" className="bg-[#1d1116]">All</option>
          <option value="placeholder" className="bg-[#1d1116]">Placeholders</option>
          <option value="written" className="bg-[#1d1116]">Written</option>
        </select>
        <label className="sr-only" htmlFor="reason-cat">Category</label>
        <select id="reason-cat" value={category} onChange={(e) => { setCategory(e.target.value); setLimit(PAGE); }} className="admin-input w-auto">
          <option value="" className="bg-[#1d1116]">All categories</option>
          {REASON_CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-[#1d1116]">{REASON_CATEGORY_LABELS[c]}</option>
          ))}
        </select>
      </div>

      <ul className="mt-5 divide-y divide-white/5 rounded-2xl border border-white/5">
        {filtered.slice(0, limit).map((r) => (
          <li key={r.number} className="px-4 py-3">
            {editing === r.number ? (
              <ActionForm action={saveReason} footer={
                <button type="button" onClick={() => setEditing(null)} className="inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-xs text-ivory/55 hover:text-ivory">
                  <X className="size-3.5" aria-hidden /> Close
                </button>
              }>
                <input type="hidden" name="number" value={r.number} />
                <p className="mb-3 font-serif text-2xl text-gold">#{r.number}</p>
                <div className="grid gap-4">
                  <div>
                    <label className="admin-label" htmlFor={`cat-${r.number}`}>Category</label>
                    <select id={`cat-${r.number}`} name="category" defaultValue={r.category} className="admin-input sm:w-72">
                      {REASON_CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-[#1d1116]">{REASON_CATEGORY_LABELS[c]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="admin-label" htmlFor={`reason-${r.number}`}>Reason</label>
                    <textarea id={`reason-${r.number}`} name="reason" required maxLength={500} rows={3} defaultValue={r.reason} className="admin-input py-3" />
                  </div>
                </div>
              </ActionForm>
            ) : (
              <button type="button" onClick={() => setEditing(r.number)} className="group flex w-full items-start gap-4 text-left">
                <span className="w-10 shrink-0 font-serif text-xl text-gold tabular-nums">{r.number}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm ${r.is_placeholder ? "text-ivory/40 italic" : "text-ivory/85"}`}>{r.reason}</span>
                  <span className="mt-0.5 block text-[0.65rem] tracking-wider text-ivory/35 uppercase">{REASON_CATEGORY_LABELS[r.category]}</span>
                </span>
                <Pencil className="mt-1 size-4 shrink-0 text-ivory/25 group-hover:text-gold" aria-label="Edit" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {filtered.length === 0 && <p className="mt-6 text-center text-sm text-ivory/45">No reasons match.</p>}
      {filtered.length > limit && (
        <div className="mt-5 text-center">
          <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="inline-flex min-h-10 items-center rounded-full border border-white/10 px-5 text-xs font-semibold text-ivory/70 hover:border-gold/40">
            Show more ({filtered.length - limit} left)
          </button>
        </div>
      )}
    </div>
  );
}
