"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Eye, Heart, Search, Shuffle, Sparkles, Sun, X } from "@/components/ui/icons";
import { toggleFavoriteReason } from "@/app/private/actions";
import { MagicScene } from "@/components/magic/MagicScene";
import { SpellText } from "@/components/magic/SpellText";
import { Ornament } from "@/components/ui/Ornament";
import { ReasonCard } from "@/components/private/reasons/ReasonCard";
import { REASON_CATEGORIES, REASON_CATEGORY_LABELS, type ReasonCategory } from "@/lib/store/types";
import { birthdayDate } from "@/data/site";
import type { Reason } from "@/lib/data/private";

const PAGE = 60;
const REVEALED_KEY = "sudu-revealed-reasons";

/** Reason of the day: #1 on her birthday, then one new reason each day after. */
function dailyNumber(now: Date): number {
  const days = Math.floor((now.getTime() - birthdayDate.getTime()) / 86_400_000);
  return days < 0 ? 1 : (days % 365) + 1;
}

type Filter = "all" | "favorites" | ReasonCategory;

export function ReasonsExplorer({ initial }: { initial: Reason[] }) {
  const [reasons, setReasons] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [spotlight, setSpotlight] = useState<{ number: number; label: string } | null>(null);
  const [spotFlipped, setSpotFlipped] = useState(false);
  const [daily, setDaily] = useState<number | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    setDaily(dailyNumber(new Date()));
    try {
      const saved = JSON.parse(window.localStorage.getItem(REVEALED_KEY) ?? "[]") as number[];
      setRevealed(new Set(saved.filter((n) => Number.isInteger(n))));
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  const markRevealed = (n: number) =>
    setRevealed((prev) => {
      if (prev.has(n)) return prev;
      const next = new Set(prev).add(n);
      window.localStorage.setItem(REVEALED_KEY, JSON.stringify([...next]));
      return next;
    });

  const flip = (n: number) => {
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
    markRevealed(n);
  };

  const toggleFavorite = (n: number) => {
    const target = reasons.find((r) => r.number === n);
    if (!target) return;
    const favorite = !target.favorite;
    setReasons((rs) => rs.map((r) => (r.number === n ? { ...r, favorite } : r)));
    startTransition(async () => {
      const res = await toggleFavoriteReason(n, favorite).catch(() => ({ ok: false }));
      if (!res.ok) setReasons((rs) => rs.map((r) => (r.number === n ? { ...r, favorite: !favorite } : r)));
    });
  };

  const openSpotlight = (n: number, label: string) => {
    setSpotFlipped(false);
    setSpotlight({ number: n, label });
    window.setTimeout(() => {
      setSpotFlipped(true);
      markRevealed(n);
    }, 650);
  };

  const random = () => {
    const pool = reasons.length > 1 && spotlight ? reasons.filter((r) => r.number !== spotlight.number) : reasons;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) openSpotlight(pick.number, "A reason, chosen by fate");
  };

  const nextUnread = () => {
    const pick = reasons.find((r) => !revealed.has(r.number));
    if (pick) openSpotlight(pick.number, "The next reason");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reasons.filter((r) => {
      if (filter === "favorites" && !r.favorite) return false;
      if (filter !== "all" && filter !== "favorites" && r.category !== filter) return false;
      if (q && !r.text.toLowerCase().includes(q) && String(r.number) !== q) return false;
      return true;
    });
  }, [reasons, filter, query]);

  const spot = spotlight ? reasons.find((r) => r.number === spotlight.number) : undefined;
  const dailyReason = daily ? reasons.find((r) => r.number === daily) : undefined;
  const chip = (active: boolean) =>
    `inline-flex min-h-9 shrink-0 items-center gap-1.5 border px-3.5 text-xs font-semibold transition ${
      active ? "border-gold bg-gold text-burgundy" : "border-white/10 text-ivory/65 hover:border-gold/40 hover:text-ivory"
    }`;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
      <header className="text-center">
        <MagicScene name="starflower" className="mb-6 h-72 sm:h-[26rem]" />
        <p className="text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">Chapter IV</p>
        <h1 className="mt-4 font-serif text-4xl text-ivory sm:text-5xl"><SpellText>365 Reasons I Love You</SpellText></h1>
        <Ornament className="mt-6" symbol="heart" />
        <p className="mx-auto mt-6 max-w-lg font-serif text-lg text-ivory/70 italic">
          One for every day of your new year. You’ve opened {revealed.size} of {reasons.length}.
        </p>
      </header>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {dailyReason && (
          <button type="button" onClick={() => openSpotlight(dailyReason.number, "Today’s reason")} className="inline-flex min-h-12 items-center gap-2 bg-gold px-6 text-xs font-bold tracking-[0.06em] text-burgundy uppercase">
            <Sun className="size-4" aria-hidden /> Today’s reason
          </button>
        )}
        <button type="button" onClick={nextUnread} disabled={revealed.size >= reasons.length} className="inline-flex min-h-12 items-center gap-2 border border-gold/40 px-6 text-xs font-semibold tracking-[0.06em] text-ivory uppercase transition hover:bg-gold/10 disabled:opacity-40">
          <Eye className="size-4" aria-hidden /> Reveal the next one
        </button>
        <button type="button" onClick={random} className="inline-flex min-h-12 items-center gap-2 border border-gold/40 px-6 text-xs font-semibold tracking-[0.06em] text-ivory uppercase transition hover:bg-gold/10">
          <Shuffle className="size-4" aria-hidden /> Random reason
        </button>
      </div>

      <div className="mt-10 flex flex-col gap-4">
        <div className="glass-dark mx-auto flex w-full max-w-md items-center gap-2 py-1 pr-2 pl-4">
          <Search className="size-4 text-gold/70" aria-hidden />
          <label htmlFor="reason-search" className="sr-only">Search reasons</label>
          <input
            id="reason-search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE);
            }}
            placeholder="Search the reasons or a number"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-ivory placeholder:text-ivory/35 focus:outline-none sm:text-sm"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="grid size-8 place-items-center text-ivory/50 hover:text-gold">
              <X className="size-4" />
            </button>
          )}
        </div>
        <div role="group" aria-label="Filter by category" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          <button type="button" className={chip(filter === "all")} aria-pressed={filter === "all"} onClick={() => { setFilter("all"); setLimit(PAGE); }}>
            All
          </button>
          <button type="button" className={chip(filter === "favorites")} aria-pressed={filter === "favorites"} onClick={() => { setFilter("favorites"); setLimit(PAGE); }}>
            <Heart className="size-3.5" aria-hidden /> Favourites
          </button>
          {REASON_CATEGORIES.map((c) => (
            <button key={c} type="button" className={chip(filter === c)} aria-pressed={filter === c} onClick={() => { setFilter(c); setLimit(PAGE); }}>
              {REASON_CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-ivory/40" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "reason" : "reasons"}
      </p>

      {filtered.length === 0 ? (
        <p className="mt-10 text-center font-serif text-xl text-ivory/60 italic">
          {filter === "favorites" ? "Tap the heart on any reason to keep it here." : "No reasons match that search."}
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {filtered.slice(0, limit).map((r) => (
            <li key={r.number} className="cv-auto">
              <ReasonCard reason={r} flipped={flipped.has(r.number)} onFlip={() => flip(r.number)} onFavorite={() => toggleFavorite(r.number)} />
            </li>
          ))}
        </ul>
      )}

      {filtered.length > limit && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="inline-flex min-h-12 items-center gap-2 border border-gold/30 px-7 text-xs font-semibold tracking-[0.06em] text-ivory uppercase hover:bg-gold/10">
            <Sparkles className="size-4" aria-hidden /> Show more reasons
          </button>
        </div>
      )}

      <div className="mt-14 flex justify-center">
        <Link href="/private/treasure-hunt" className="inline-flex min-h-12 items-center gap-2 border border-gold/40 px-8 text-xs font-semibold tracking-[0.06em] text-ivory uppercase transition hover:bg-gold/10">
          Next: The Treasure Hunt <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      <AnimatePresence>
        {spot && spotlight && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={spotlight.label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSpotlight(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#060d16]/90 p-5"
          >
            <motion.div
              initial={{ scale: 0.8, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm text-center"
            >
              <p className="mb-5 text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">{spotlight.label}</p>
              <ReasonCard large reason={spot} flipped={spotFlipped} onFlip={() => setSpotFlipped((f) => !f)} onFavorite={() => toggleFavorite(spot.number)} />
              <div className="mt-6 flex justify-center gap-3">
                <button type="button" onClick={random} className="inline-flex min-h-11 items-center gap-2 border border-gold/40 px-5 text-xs font-semibold tracking-[0.06em] text-ivory uppercase hover:bg-gold/10">
                  <Shuffle className="size-4" aria-hidden /> Another
                </button>
                <button type="button" onClick={() => setSpotlight(null)} className="inline-flex min-h-11 items-center px-5 text-xs font-semibold tracking-[0.06em] text-ivory/60 uppercase hover:text-ivory">
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
