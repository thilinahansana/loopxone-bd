"use client";

import { useState, useTransition } from "react";
import { Check, Heart, LoaderCircle, Star, StarOff, Trash2, X } from "lucide-react";
import { moderateWish } from "@/app/admin/actions";
import type { AdminWish } from "@/types/content";

type Action = "approve" | "reject" | "feature" | "unfeature" | "delete";

const statusStyle: Record<AdminWish["status"], string> = {
  pending: "bg-amber-400/15 text-amber-200",
  approved: "bg-emerald-400/15 text-emerald-200",
  rejected: "bg-rose-400/15 text-rose-200",
};

export function WishModerationCard({ wish }: { wish: AdminWish }) {
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = (action: Action) => {
    if (action === "delete" && !window.confirm(`Permanently delete the wish from “${wish.name}”? This cannot be undone.`)) {
      return;
    }
    setBusy(action);
    setError(null);
    const fd = new FormData();
    fd.set("id", wish.id);
    fd.set("action", action);
    startTransition(async () => {
      const res = await moderateWish(fd);
      if (!res.ok) setError(res.message ?? "Something went wrong.");
      setBusy(null);
    });
  };

  const btn =
    "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition disabled:opacity-50";

  return (
    <article className="glass-dark rounded-2xl p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-wider uppercase ${statusStyle[wish.status]}`}>
          {wish.status}
        </span>
        {wish.isFeatured && (
          <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-wider text-gold uppercase">
            <Star className="size-3 fill-current" aria-hidden /> Featured
          </span>
        )}
        <time className="ml-auto text-xs text-ivory/45" dateTime={wish.createdAt}>
          {new Date(wish.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
        </time>
      </div>
      <div className="mt-3 flex items-center gap-3">
        {wish.avatar?.startsWith("/api/") && (
          // eslint-disable-next-line @next/next/no-img-element -- uploaded avatar, visible to the admin before approval
          <img src={wish.avatar} alt="" className="size-11 rounded-full object-cover" />
        )}
      <p className="font-semibold text-ivory">
        {wish.name}
        {wish.relationship && <span className="font-normal text-ivory/55"> · {wish.relationship}</span>}
        {wish.location && <span className="font-normal text-ivory/55"> · {wish.location}</span>}
      </p>
      {wish.hearts > 0 && (
        <span className="ml-auto inline-flex items-center gap-1 text-xs text-rose-200/80">
          <Heart className="size-3.5 fill-current" aria-hidden /> {wish.hearts}
        </span>
      )}
      </div>
      <p className="mt-2 font-serif text-lg leading-relaxed whitespace-pre-line text-ivory/85">{wish.message}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {wish.status !== "approved" && (
          <button type="button" disabled={pending} onClick={() => run("approve")} className={`${btn} border-emerald-300/30 text-emerald-200 hover:bg-emerald-300/10`}>
            {busy === "approve" ? <LoaderCircle className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} Approve
          </button>
        )}
        {wish.status !== "rejected" && (
          <button type="button" disabled={pending} onClick={() => run("reject")} className={`${btn} border-rose-300/30 text-rose-200 hover:bg-rose-300/10`}>
            {busy === "reject" ? <LoaderCircle className="size-3.5 animate-spin" /> : <X className="size-3.5" />} Reject
          </button>
        )}
        {wish.isFeatured ? (
          <button type="button" disabled={pending} onClick={() => run("unfeature")} className={`${btn} border-gold/30 text-gold hover:bg-gold/10`}>
            {busy === "unfeature" ? <LoaderCircle className="size-3.5 animate-spin" /> : <StarOff className="size-3.5" />} Unfeature
          </button>
        ) : (
          <button type="button" disabled={pending} onClick={() => run("feature")} className={`${btn} border-gold/30 text-gold hover:bg-gold/10`}>
            {busy === "feature" ? <LoaderCircle className="size-3.5 animate-spin" /> : <Star className="size-3.5" />} Feature
          </button>
        )}
        <button type="button" disabled={pending} onClick={() => run("delete")} className={`${btn} ml-auto border-white/10 text-ivory/50 hover:border-rose-300/40 hover:text-rose-200`}>
          {busy === "delete" ? <LoaderCircle className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />} Delete
        </button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
    </article>
  );
}
