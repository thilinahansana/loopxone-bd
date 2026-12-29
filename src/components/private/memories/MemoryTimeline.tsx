"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Camera, ChevronLeft, ChevronRight, X } from "@/components/ui/icons";
import { MagicScene } from "@/components/magic/MagicScene";
import { SpellText } from "@/components/magic/SpellText";
import { Ornament } from "@/components/ui/Ornament";
import { Polaroid, formatMemoryDate } from "@/components/private/memories/Polaroid";
import type { Memory } from "@/lib/data/private";


export function MemoryTimeline({ memories }: { memories: Memory[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const go = useCallback(
    (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + memories.length) % memories.length)),
    [memories.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, go]);

  const current = open === null ? null : memories[open];

  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6 sm:pt-16">
      <header className="text-center">
        <MagicScene name="boats" className="-mx-4 mb-4 h-60 sm:mx-0 sm:h-96" />
        <p className="text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">Chapter II</p>
        <h1 className="mt-4 font-serif text-4xl text-ivory sm:text-5xl"><SpellText>Our Memories</SpellText></h1>
        <Ornament className="mt-6" symbol="heart" />
        <p className="mx-auto mt-6 max-w-lg font-serif text-lg text-ivory/70 italic">
          Every little moment that brought us here. Tap a photo to hold it a little closer.
        </p>
      </header>

      {memories.length === 0 ? (
        <div className="glass-dark mx-auto mt-14 max-w-md p-10 text-center">
          <Camera className="mx-auto size-8 text-gold/70" aria-hidden />
          <p className="mt-4 font-serif text-2xl text-ivory">Our memories are being gathered</p>
          <p className="mt-2 text-sm text-ivory/55">Photos will appear here soon.</p>
        </div>
      ) : (
        <ol className="relative mt-16">
          {/* the thread of time */}
          <span aria-hidden className="absolute bottom-0 left-5 top-0 w-0 border-l border-gold/50 md:left-1/2" />
          {memories.map((memory, i) => {
            const left = i % 2 === 0;
            return (
              <li key={memory.id} className="relative mb-16 pl-14 md:mb-24 md:grid md:grid-cols-2 md:gap-16 md:pl-0">
                <span
                  aria-hidden
                  className={`absolute left-5 top-10 grid -translate-x-1/2 place-items-center md:left-1/2 ${
                    memory.milestone ? "size-5" : "size-3"
                  }`}
                >
                  <span className={`animate-glow rounded-full bg-gold-light shadow-[0_0_20px_6px_#ffc46b88] ${memory.milestone ? "size-5" : "size-3"}`} />
                </span>

                <motion.div
                  initial={{ opacity: 0, y: 60, rotate: left ? -4 : 4 }}
                  whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  className={left ? "md:col-start-1 md:pr-4" : "md:col-start-2 md:pl-4"}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(i)}
                    className="group block w-full max-w-sm text-left md:mx-auto"
                    aria-label={`Open memory: ${memory.title}`}
                  >
                    <Polaroid memory={memory} />
                  </button>
                  {memory.description && (
                    <p className="mt-6 max-w-sm font-serif text-lg leading-relaxed text-ivory/75 italic md:mx-auto">
                      {memory.description}
                    </p>
                  )}
                </motion.div>
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-6 flex justify-center">
        <Link
          href="/private/music"
          className="inline-flex min-h-12 items-center gap-2 border border-gold/40 px-8 text-xs font-semibold tracking-[0.06em] text-ivory uppercase transition hover:bg-gold/10"
        >
          Next: Our Music <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      <AnimatePresence>
        {current && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#060d16]/92 p-4"
            onClick={close}
          >
            <motion.figure
              key={current.id}
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) go(1);
                else if (info.offset.x > 80) go(-1);
              }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-full w-full max-w-3xl cursor-grab flex-col items-center active:cursor-grabbing"
            >
              {current.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated media
                <img
                  src={current.imageUrl}
                  alt={current.title}
                  draggable={false}
                  className="max-h-[68dvh] w-auto object-contain ring-8 ring-[#fbf7f0]"
                />
              ) : (
                <div className="grid aspect-[4/5] w-full max-w-xs place-items-center bg-[#101c2a] ring-8 ring-[#fbf7f0]">
                  <Camera className="size-10 text-gold/50" aria-hidden />
                </div>
              )}
              <figcaption className="mt-6 max-w-xl text-center">
                <p className="font-script text-4xl text-gold-light">{current.title}</p>
                {formatMemoryDate(current.date) && (
                  <p className="mt-1 text-xs tracking-[0.06em] text-ivory/50 uppercase">{formatMemoryDate(current.date)}</p>
                )}
                {current.description && <p className="mt-3 font-serif text-lg text-ivory/80 italic">{current.description}</p>}
              </figcaption>
            </motion.figure>

            <button type="button" onClick={close} aria-label="Close" className="absolute right-4 top-4 grid size-11 place-items-center bg-white/10 text-ivory hover:bg-white/20">
              <X className="size-5" />
            </button>
            {memories.length > 1 && (
              <>
                <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous memory" className="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center bg-white/10 text-ivory hover:bg-white/20 sm:grid">
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next memory" className="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center bg-white/10 text-ivory hover:bg-white/20 sm:grid">
                  <ChevronRight className="size-5" />
                </button>
                <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs tracking-[0.06em] text-ivory/40">
                  {(open ?? 0) + 1} / {memories.length}
                </p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
