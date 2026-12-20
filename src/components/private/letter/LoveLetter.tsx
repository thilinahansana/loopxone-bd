"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, FastForward, Heart } from "lucide-react";
import { Envelope } from "@/components/private/Envelope";
import { PlaceholderBadge } from "@/components/private/PlaceholderBadge";
import { WaxSeal } from "@/components/ui/Illustrations";
import { useTypewriter } from "@/hooks/useTypewriter";
import type { LetterSection } from "@/lib/data/private";

function Section({
  section,
  active,
  skip,
  onDone,
}: {
  section: LetterSection;
  active: boolean;
  skip: boolean;
  onDone: () => void;
}) {
  const { shown, done } = useTypewriter(section.body, active, { skip });
  const reported = useRef(false);

  useEffect(() => {
    if (done && !reported.current) {
      reported.current = true;
      onDone();
    }
  }, [done, onDone]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="mt-9 first:mt-0"
    >
      {section.heading && (
        <h2 className="font-script text-3xl leading-tight text-rose-deep sm:text-4xl">{section.heading}</h2>
      )}
      {section.placeholder && <PlaceholderBadge tone="light" className="mt-2" />}
      <p aria-hidden className="mt-3 font-serif text-[1.2rem] leading-[1.85] whitespace-pre-line text-[#3b2026] italic sm:text-[1.32rem]">
        {shown}
        {!done && <span aria-hidden className="ml-0.5 inline-block h-5 w-px translate-y-1 animate-pulse bg-rose-deep/70" />}
      </p>
      {/* Screen readers get the full text at once. */}
      <span className="sr-only">{section.body}</span>
    </motion.section>
  );
}

export function LoveLetter({ sections, closing }: { sections: LetterSection[]; closing: string }) {
  const [stage, setStage] = useState<"sealed" | "opening" | "reading">("sealed");
  const [visible, setVisible] = useState(1);
  const [typedUpTo, setTypedUpTo] = useState(0);
  const [skip, setSkip] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const allTyped = typedUpTo >= sections.length;
  const finished = allTyped && visible >= sections.length;

  const open = () => {
    setStage("opening");
    window.setTimeout(() => setStage("reading"), 2100);
  };

  useEffect(() => {
    if (stage === "reading") bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [visible, stage, finished]);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-16">
      <AnimatePresence mode="wait">
        {stage !== "reading" ? (
          <motion.div
            key="envelope"
            exit={{ opacity: 0, scale: 0.94, filter: "blur(8px)" }}
            transition={{ duration: 0.7 }}
            className="flex flex-col items-center pt-10 text-center"
          >
            <p className="text-[0.7rem] font-semibold tracking-[0.38em] text-gold uppercase">Chapter I</p>
            <h1 className="mt-4 font-serif text-5xl font-light text-ivory sm:text-6xl">A Letter for You</h1>
            <div className="mt-14 w-full">
              <Envelope open={stage === "opening"}>
                <p className="font-script text-3xl text-rose-deep">For My Love</p>
                <div className="mx-auto mt-2 h-px w-2/3 bg-gradient-to-r from-transparent via-gold to-transparent" />
                <p className="mt-2 font-serif text-sm text-burgundy/70 italic">with all my heart</p>
              </Envelope>
            </div>
            <button
              type="button"
              onClick={open}
              disabled={stage === "opening"}
              className="mt-16 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] px-9 text-xs font-bold tracking-[0.28em] text-burgundy uppercase shadow-[0_12px_40px_-12px_rgba(198,161,107,0.7)] transition disabled:opacity-60"
            >
              Break the seal
            </button>
          </motion.div>
        ) : (
          <motion.article
            key="paper"
            initial={{ opacity: 0, y: 60, rotateX: 12 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative [perspective:1400px]"
            aria-label="A love letter"
          >
            <div className="relative overflow-hidden rounded-[6px] bg-[radial-gradient(ellipse_at_top,#fffaf1_0%,#f6ead6_55%,#ecd9bb_100%)] px-6 pt-16 pb-14 text-left shadow-[0_50px_120px_-40px_rgba(0,0,0,0.9),inset_0_0_80px_rgba(168,131,79,0.25)] sm:px-14 sm:pt-20">
              {/* paper texture + ruled lines */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.35]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(transparent, transparent 37px, rgba(168,131,79,0.18) 38px)",
                }}
              />
              <div aria-hidden className="pointer-events-none absolute inset-3 rounded-[3px] border border-[#c6a16b]/40" />
              <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/3">
                <WaxSeal size={84} />
              </div>

              <div className="relative">
                {sections.slice(0, visible).map((section, i) => (
                  <Section
                    key={section.id}
                    section={section}
                    active
                    skip={skip}
                    onDone={() => setTypedUpTo((n) => Math.max(n, i + 1))}
                  />
                ))}

                <AnimatePresence>
                  {finished && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 1.4, delay: 0.4 }}
                      className="mt-14 text-center"
                    >
                      <div aria-hidden className="mx-auto h-px w-40 bg-gradient-to-r from-transparent via-[#a8834f] to-transparent" />
                      <p className="mt-8 font-script text-4xl leading-snug text-rose-deep sm:text-5xl">{closing}</p>
                      <Heart className="mx-auto mt-6 size-6 fill-rose-soft text-rose-soft" aria-hidden />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div ref={bottomRef} className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {!finished && typedUpTo >= visible && visible < sections.length && (
                <button
                  type="button"
                  onClick={() => setVisible((v) => v + 1)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-gold/40 px-7 text-xs font-semibold tracking-[0.24em] text-ivory uppercase transition hover:bg-gold/10"
                >
                  Keep reading <ArrowRight className="size-4" aria-hidden />
                </button>
              )}
              {!finished && (
                <button
                  type="button"
                  onClick={() => {
                    setSkip(true);
                    setVisible(sections.length);
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[0.68rem] font-semibold tracking-[0.2em] text-ivory/50 uppercase transition hover:text-gold"
                >
                  <FastForward className="size-3.5" aria-hidden /> Show the whole letter
                </button>
              )}
              {finished && (
                <Link
                  href="/private/memories"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#a8834f] via-[#e3c99a] to-[#a8834f] px-8 text-xs font-bold tracking-[0.24em] text-burgundy uppercase"
                >
                  Next: Our Memories <ArrowRight className="size-4" aria-hidden />
                </Link>
              )}
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}
