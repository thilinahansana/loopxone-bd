"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Map as MapIcon, X } from "lucide-react";
import { Confetti, type ConfettiHandle } from "@/components/animations/Confetti";
import { Ornament } from "@/components/ui/Ornament";
import { PlaceholderBadge } from "@/components/private/PlaceholderBadge";
import { GiftBox } from "@/components/private/gifts/GiftBox";
import type { Gift } from "@/lib/data/private";

const OPENED_KEY = "sudu-opened-gifts";

export function MysteryGifts({ gifts }: { gifts: Gift[] }) {
  const reduce = useReducedMotion();
  const [opened, setOpened] = useState<Set<number>>(new Set());
  const [reading, setReading] = useState<Gift | null>(null);
  const [lockedNote, setLockedNote] = useState<number | null>(null);
  const confetti = useRef<ConfettiHandle>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(OPENED_KEY) ?? "[]") as number[];
      setOpened(new Set(saved.filter((n) => gifts.some((g) => g.number === n && !g.locked))));
    } catch {
      /* ignore */
    }
  }, [gifts]);

  useEffect(() => {
    if (!reading) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setReading(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reading]);

  const openGift = (gift: Gift, e: React.MouseEvent) => {
    if (gift.locked) {
      setLockedNote(gift.number);
      window.setTimeout(() => setLockedNote((n) => (n === gift.number ? null : n)), 2600);
      return;
    }
    const first = !opened.has(gift.number);
    const next = new Set(opened).add(gift.number);
    setOpened(next);
    window.localStorage.setItem(OPENED_KEY, JSON.stringify([...next]));
    if (first) {
      const r = e.currentTarget.getBoundingClientRect();
      confetti.current?.burst(r.left + r.width / 2, r.top + r.height / 3);
    }
    window.setTimeout(() => setReading(gift), first && !reduce ? 900 : 0);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6 sm:pt-16">
      <Confetti ref={confetti} />
      <header className="text-center">
        <p className="text-[0.7rem] font-semibold tracking-[0.38em] text-gold uppercase">Chapter VI</p>
        <h1 className="mt-4 font-serif text-5xl font-light text-ivory sm:text-6xl">Mystery Gifts</h1>
        <Ornament className="mt-6" symbol="heart" />
        <p className="mx-auto mt-6 max-w-lg font-serif text-lg text-ivory/70 italic">
          Four little boxes, each holding a piece of my heart. Some only open once the treasure is found.
        </p>
      </header>

      <ul className="mt-16 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2">
        {gifts.map((gift, i) => {
          const isOpen = opened.has(gift.number);
          return (
            <li key={gift.number} className="text-center">
              <motion.button
                type="button"
                onClick={(e) => openGift(gift, e)}
                whileHover={reduce || gift.locked ? undefined : { rotate: [0, -3, 3, -2, 0], transition: { duration: 0.6 } }}
                whileTap={{ scale: 0.97 }}
                aria-label={gift.locked ? `Gift ${gift.number}, locked until the treasure hunt is finished` : isOpen ? `Read gift ${gift.number}: ${gift.title}` : `Open gift ${gift.number}`}
                className={`group w-full rounded-3xl pb-4 pt-12 transition ${gift.locked ? "cursor-not-allowed opacity-75" : "hover:bg-white/[0.03]"}`}
              >
                <GiftBox variant={i} open={isOpen} locked={gift.locked} />
                <p className="mt-6 text-[0.65rem] font-semibold tracking-[0.3em] text-gold uppercase">Gift {gift.number}</p>
                <p className="mt-1 font-serif text-2xl text-ivory">{isOpen ? gift.title : (gift.teaser ?? "A little mystery")}</p>
                <p className="mt-2 text-xs text-ivory/45">
                  {gift.locked ? "Locked · finish the treasure hunt" : isOpen ? "Tap to read again" : "Tap to open"}
                </p>
              </motion.button>
              <AnimatePresence>
                {lockedNote === gift.number && (
                  <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className="mt-2 font-serif text-lg text-rose-soft italic">
                    Not yet, my love. The treasure hunt holds its key.
                  </motion.p>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>

      <div className="mt-14 flex flex-wrap justify-center gap-3">
        {gifts.some((g) => g.locked) && (
          <Link href="/private/treasure-hunt" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-gold/40 px-7 text-xs font-semibold tracking-[0.22em] text-ivory uppercase hover:bg-gold/10">
            <MapIcon className="size-4" aria-hidden /> Go to the treasure hunt
          </Link>
        )}
        <Link href="/private/finale" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] px-8 text-xs font-bold tracking-[0.24em] text-burgundy uppercase">
          The Finale <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      <AnimatePresence>
        {reading && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={reading.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReading(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#0d0709]/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 180, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-lg rounded-[6px] bg-[radial-gradient(ellipse_at_top,#fffaf1_0%,#f3e5cd_100%)] px-7 py-12 text-center text-[#3b2026] shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)] sm:px-12"
            >
              <span aria-hidden className="pointer-events-none absolute inset-3 rounded-[3px] border border-[#c6a16b]/45" />
              <button type="button" onClick={() => setReading(null)} aria-label="Close" className="absolute right-4 top-4 grid size-10 place-items-center rounded-full text-[#8f6c3c] hover:bg-[#8f6c3c]/10">
                <X className="size-5" />
              </button>
              <p className="text-[0.65rem] font-semibold tracking-[0.35em] text-[#8f6c3c] uppercase">Gift {reading.number}</p>
              <h2 className="mt-2 font-script text-5xl text-rose-deep">{reading.title}</h2>
              {reading.placeholder && <PlaceholderBadge tone="light" className="mt-3" />}
              {reading.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated media
                <img src={reading.imageUrl} alt="" className="mx-auto mt-6 max-h-72 rounded-md object-cover shadow-lg ring-4 ring-white" />
              )}
              <p className="mt-6 font-serif text-xl leading-relaxed whitespace-pre-line italic">{reading.message}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
