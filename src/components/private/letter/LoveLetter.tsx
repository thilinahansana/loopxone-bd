"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, FastForward, Heart } from "@/components/ui/icons";
import { SpellText } from "@/components/magic/SpellText";
import { Ornament } from "@/components/ui/Ornament";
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
      <p aria-hidden className="mt-3 font-serif text-[1.2rem] leading-[1.85] whitespace-pre-line text-[#2a2338] italic sm:text-[1.32rem]">
        {shown}
        {!done && <span className="quill-tip" />}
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
    window.setTimeout(() => setStage("reading"), 3600);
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
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col items-center pt-10 text-center"
          >
            <p className="text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">Chapter I</p>
            <h1 className="mt-4 font-serif text-4xl text-ivory sm:text-5xl"><SpellText>A Letter for You</SpellText></h1>
            <div className="mt-4 w-full">
              <Envelope open={stage === "opening"} title="My Love" note="with all my heart" />
            </div>
            <button
              type="button"
              onClick={open}
              disabled={stage === "opening"}
              className="mt-10 inline-flex min-h-12 items-center gap-2 bg-gold px-9 text-xs font-bold tracking-[0.06em] text-burgundy uppercase transition disabled:opacity-60"
            >
              Break the seal
            </button>
          </motion.div>
        ) : (
          <motion.article
            key="paper"
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative [perspective:1400px]"
            aria-label="A love letter"
          >
            <div className="sheet relative mt-12 px-3 pt-14 pb-12 text-left sm:px-12">
              <div className="absolute -top-10 left-1/2 -translate-x-1/2">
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
                      <Ornament symbol="heart" />
                      <p className="mt-8 font-script text-4xl leading-snug text-rose-deep sm:text-5xl">{closing}</p>
                      <div aria-hidden className="mt-4 text-rose-soft"><Heart className="mx-auto size-7 fill-current" /></div>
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
                  className="inline-flex min-h-12 items-center gap-2 border border-gold/40 px-7 text-xs font-semibold tracking-[0.06em] text-ivory uppercase transition hover:bg-gold/10"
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
                  className="inline-flex min-h-11 items-center gap-2 px-5 text-[0.7rem] font-semibold tracking-[0.06em] text-ivory/50 uppercase transition hover:text-gold"
                >
                  <FastForward className="size-3.5" aria-hidden /> Show the whole letter
                </button>
              )}
              {finished && (
                <Link
                  href="/private/memories"
                  className="inline-flex min-h-12 items-center gap-2 bg-gold px-8 text-xs font-bold tracking-[0.06em] text-burgundy uppercase"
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
