"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarHeart, Camera, Film, Gift, Heart, RotateCcw, SkipForward, X } from "@/components/ui/icons";
import { AsciiBanner } from "@/components/ascii/AsciiBanner";
import { AsciiHeart } from "@/components/ascii/AsciiHeart";
import { AsciiScene } from "@/components/ascii/AsciiScene";
import { AsciiPhoto } from "@/components/ascii/AsciiPhoto";
import { Decode } from "@/components/ascii/Decode";
import { Confetti, type ConfettiHandle } from "@/components/animations/Confetti";
import { Fireworks } from "@/components/animations/Fireworks";
import { FloatingPetals } from "@/components/animations/FloatingPetals";
import { BirthdayCake } from "@/components/public/BirthdayCake";
import { PlaceholderBadge } from "@/components/private/PlaceholderBadge";
import { useMusic } from "@/components/private/music/MusicProvider";
import { WaxSeal } from "@/components/ui/Illustrations";
import type { Finale as FinaleData } from "@/lib/data/private";

/**
 * Steps of the cinematic sequence and how long each one holds (ms).
 *  0 glow · 1 "Today is all about you." · 2 petals · 3 "Happy Birthday" ·
 *  4 cake · 5 candles light · 6 fireworks · 7 everything else revealed
 */
const TIMINGS = [1800, 3200, 1600, 3200, 1800, 2200, 3200];
const LAST = TIMINGS.length;

const revealDate = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? null
    : new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
};

export function Finale({ data }: { data: FinaleData }) {
  const reduce = useReducedMotion();
  const music = useMusic();
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const [videoOpen, setVideoOpen] = useState(false);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const confetti = useRef<ConfettiHandle>(null);

  // Reduced motion: skip straight to the final, calm layout.
  useEffect(() => {
    if (reduce) setStep(LAST);
  }, [reduce, run]);

  useEffect(() => {
    if (reduce || step >= LAST) return;
    const t = window.setTimeout(() => setStep((s) => s + 1), TIMINGS[step]);
    return () => window.clearTimeout(t);
  }, [step, reduce, run]);

  useEffect(() => {
    if (step === 6) confetti.current?.burst();
  }, [step]);

  const replay = useCallback(() => {
    setVideoOpen(false);
    setSurpriseOpen(false);
    setStep(0);
    setRun((r) => r + 1);
    window.scrollTo({ top: 0 });
  }, []);

  const openSurprise = () => {
    setSurpriseOpen(true);
    window.setTimeout(() => confetti.current?.burst(), 250);
  };

  const openVideo = () => {
    if (music.playing) music.toggle(); // let her hear the message
    setVideoOpen(true);
  };

  const at = (n: number) => step >= n;
  const finale = at(LAST);
  const date = revealDate(data.surprise.revealDate);

  return (
    <div className={`relative ${finale ? "" : "h-[calc(100dvh-5rem)] overflow-hidden"}`}>
      <Confetti ref={confetti} />
      <Fireworks active={step === 6 || surpriseOpen} intensity={surpriseOpen ? 1.3 : 1} />
      {at(2) && <FloatingPetals count={reduce ? 0 : 28} seed={99 + run} className="z-[4]" />}

      {/* A heart beats in the dark, then steps back behind the words */}
      <motion.div
        aria-hidden
        key={`glow-${run}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: at(3) ? 0 : at(1) ? 0.35 : 1 }}
        transition={{ duration: 1.2 }}
        className="pointer-events-none fixed inset-x-0 top-[14vh] z-0 px-4"
      >
        <AsciiHeart className="mx-auto w-full max-w-2xl" />
      </motion.div>

      {!finale && (
        <button
          type="button"
          onClick={() => setStep(LAST)}
          className="fixed bottom-6 right-5 z-[60] inline-flex min-h-11 items-center gap-2 border border-white/10 bg-black/30 px-4 text-[0.7rem] font-semibold tracking-[0.06em] text-ivory/60 uppercase hover:text-ivory"
        >
          <SkipForward className="size-3.5" aria-hidden /> Skip
        </button>
      )}

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 pt-[12vh] text-center sm:px-6" aria-live="polite">
        <AnimatePresence mode="wait">
          {at(1) && !at(3) && (
            <motion.p
              key={`about-${run}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 1.4 }}
              className="font-serif text-4xl font-light text-ivory sm:text-6xl"
            >
              <Decode>Today is all about you.</Decode>
            </motion.p>
          )}
        </AnimatePresence>

        {at(3) && (
          <motion.h1
            key={`hb-${run}`}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-5xl leading-[1.05] font-light text-ivory sm:text-7xl"
          >
            Happy Birthday,
            <AsciiBanner text="My Love" className="mx-auto mt-5 w-full max-w-xl" />
          </motion.h1>
        )}

        {at(4) && (
          <motion.div
            key={`cake-${run}`}
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative mt-8 w-72 sm:w-96"
          >
            <BirthdayCake lit={at(5)} className="w-full" />
            {at(5) && !finale && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-4 font-serif text-xl text-ivory/70 italic">
                Close your eyes and make a wish…
              </motion.p>
            )}
          </motion.div>
        )}

        {finale && (
          <div className="w-full pb-10">
            {/* Couple photograph */}
            <motion.figure
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: reduce ? 0 : 0.3 }}
              className="sheet mx-auto mt-16 w-full max-w-sm p-2 pb-4"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#1d0c12]">
                {data.photoUrl ? (
                  <AsciiPhoto src={data.photoUrl} alt="Our favourite photograph" className="size-full" />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 text-gold/50">
                    <Camera className="size-9" aria-hidden />
                    <span className="text-[0.7rem] font-semibold tracking-[0.06em] uppercase">Our favourite photo</span>
                    <PlaceholderBadge />
                  </div>
                )}
              </div>
              <figcaption className="mt-4 font-script text-3xl text-rose-deep">{data.photoCaption ?? "You & me"}</figcaption>
            </motion.figure>

            {/* Video message */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : 1 }} className="mt-12">
              {data.videoUrl ? (
                <button type="button" onClick={openVideo} className="inline-flex min-h-12 items-center gap-2 border border-gold/50 bg-gold/10 px-7 text-xs font-semibold tracking-[0.06em] text-ivory uppercase transition hover:bg-gold/20">
                  <Film className="size-4" aria-hidden /> A message from me
                </button>
              ) : (
                <p className="inline-flex items-center gap-2 text-sm text-ivory/45">
                  <Film className="size-4" aria-hidden /> A video message will appear here.
                </p>
              )}
            </motion.div>

            {/* A lotus opens over still water before the last words */}
            <AsciiScene name="lotus" className="-mx-4 mt-14 h-72 sm:mx-0 sm:h-[26rem]" />

            {/* Final letter */}
            <motion.article
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: reduce ? 0 : 1.6 }}
              className="sheet relative mx-auto mt-14 max-w-xl px-4 pt-20 pb-10 sm:px-10"
            >
              <div className="absolute left-1/2 top-0 -translate-x-1/2">
                <WaxSeal size={70} />
              </div>
              {data.placeholder.message && <PlaceholderBadge tone="light" />}
              <p className="mt-3 font-serif text-xl leading-[1.8] whitespace-pre-line italic sm:text-2xl">{data.finalMessage}</p>
              <Heart className="mx-auto mt-8 size-6 fill-rose-soft text-rose-soft" aria-hidden />
            </motion.article>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : 2.4 }} className="mt-14 flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={openSurprise}
                className="inline-flex min-h-14 items-center gap-3 bg-gold px-10 text-sm font-bold tracking-[0.06em] text-burgundy uppercase transition"
              >
                <Gift className="size-5" aria-hidden /> One More Little Surprise
              </button>
              <div className="flex gap-2">
                <button type="button" onClick={replay} className="inline-flex min-h-11 items-center gap-2 px-5 text-[0.7rem] font-semibold tracking-[0.06em] text-ivory/55 uppercase hover:text-gold">
                  <RotateCcw className="size-3.5" aria-hidden /> Replay
                </button>
                <Link href="/private" className="inline-flex min-h-11 items-center px-5 text-[0.7rem] font-semibold tracking-[0.06em] text-ivory/55 uppercase hover:text-gold">
                  Back to our universe
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {/* Video modal */}
      <AnimatePresence>
        {videoOpen && data.videoUrl && (
          <motion.div role="dialog" aria-modal="true" aria-label="Video message" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4" onClick={() => setVideoOpen(false)}>
            <div className="relative w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
              <video src={data.videoUrl} controls autoPlay playsInline preload="metadata" className="max-h-[80dvh] w-full bg-black" />
              <button type="button" onClick={() => setVideoOpen(false)} aria-label="Close video" className="absolute -top-14 right-0 grid size-11 place-items-center bg-white/10 text-ivory hover:bg-white/20">
                <X className="size-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final surprise */}
      <AnimatePresence>
        {surpriseOpen && (
          <motion.div role="dialog" aria-modal="true" aria-label={data.surprise.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-[#0d0709]/85 p-4" onClick={() => setSurpriseOpen(false)}>
            <motion.div
              initial={{ scaleY: 0.05, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-dark relative my-auto w-full max-w-lg px-7 py-12 text-center sm:px-12"
            >
              <button type="button" onClick={() => setSurpriseOpen(false)} aria-label="Close" className="absolute right-4 top-4 grid size-10 place-items-center text-ivory/60 hover:bg-white/10">
                <X className="size-5" />
              </button>
              <div className="mx-auto grid size-20 place-items-center bg-gold text-burgundy">
                <Gift className="size-9" aria-hidden />
              </div>
              <p className="mt-6 text-[0.7rem] font-semibold tracking-[0.06em] text-gold uppercase">Your real-world surprise</p>
              <h2 className="mt-3 font-script text-5xl leading-tight text-gold-light">{data.surprise.title}</h2>
              {data.placeholder.surprise && <PlaceholderBadge className="mt-3" />}
              <p className="mt-5 font-serif text-xl leading-relaxed whitespace-pre-line text-ivory/85 italic">{data.surprise.message}</p>
              {date && (
                <p className="mt-6 inline-flex items-center gap-2 border border-gold/40 px-5 py-2 text-sm text-ivory">
                  <CalendarHeart className="size-4 text-gold" aria-hidden /> {date}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
