"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Confetti, type ConfettiHandle } from "@/components/animations/Confetti";
import { birthdayDate, getBirthdayPhase, type BirthdayPhase } from "@/data/site";

type Parts = { days: number; hours: number; minutes: number; seconds: number };

function partsUntil(target: number, now: number): Parts {
  const diff = Math.max(0, target - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

/**
 * Countdown to January 5, 2027 (Sri Lanka time). Switches to a celebration
 * with confetti on the day. Renders placeholder digits on the server so the
 * layout never shifts and there is no hydration mismatch.
 */
export function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  const confetti = useRef<ConfettiHandle>(null);
  const celebrated = useRef(false);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const phase: BirthdayPhase | null = now === null ? null : getBirthdayPhase(new Date(now));

  useEffect(() => {
    if (phase === "today" && !celebrated.current) {
      celebrated.current = true;
      const t = window.setTimeout(() => confetti.current?.burst(), 700);
      return () => window.clearTimeout(t);
    }
  }, [phase]);

  const parts = now === null ? null : partsUntil(birthdayDate.getTime(), now);
  const units: { label: string; value: number | undefined }[] = [
    { label: "Days", value: parts?.days },
    { label: "Hours", value: parts?.hours },
    { label: "Minutes", value: parts?.minutes },
    { label: "Seconds", value: parts?.seconds },
  ];

  return (
    <div className="w-full">
      <Confetti ref={confetti} />
      <AnimatePresence mode="wait">
        {phase === "today" ? (
          <motion.div
            key="today"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-light mx-auto max-w-md rounded-3xl px-6 py-6 text-center"
          >
            <p className="text-[0.68rem] font-semibold tracking-[0.3em] text-wine/70 uppercase">It’s finally here</p>
            <p className="mt-2 font-serif text-3xl text-wine sm:text-4xl">Today is My Love’s birthday! 🎉</p>
            <button
              type="button"
              onClick={() => confetti.current?.burst()}
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-wine px-6 text-xs font-semibold tracking-[0.2em] text-cream uppercase transition hover:bg-[#7d2f42]"
            >
              Throw more confetti
            </button>
          </motion.div>
        ) : phase === "after" ? (
          <motion.div
            key="after"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-light mx-auto max-w-md rounded-3xl px-6 py-6 text-center"
          >
            <p className="font-serif text-2xl text-wine">Thank you for celebrating My Love with us 💛</p>
          </motion.div>
        ) : (
          <motion.div key="before" className="mx-auto max-w-lg">
            <p className="text-center text-[0.68rem] font-semibold tracking-[0.3em] text-wine/70 uppercase">
              Counting down to her day
            </p>
            <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-live="off">
              {units.map((u) => (
                <div key={u.label} className="glass-light rounded-2xl px-1 py-3 text-center sm:py-4">
                  <span className="block font-serif text-3xl leading-none font-medium text-wine tabular-nums sm:text-5xl">
                    {u.value === undefined ? "--" : String(u.value).padStart(2, "0")}
                  </span>
                  <span className="mt-2 block text-[0.6rem] font-semibold tracking-[0.18em] text-ink/55 uppercase sm:text-[0.65rem]">
                    {u.label}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
