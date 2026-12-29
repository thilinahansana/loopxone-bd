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
 * Countdown to January 5, 2027 (Sri Lanka time). It stops at 00 00 00 00 when
 * the day arrives and stays there, with a celebration message underneath.
 * Placeholder digits render on the server so the layout never shifts.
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
      <div className="mx-auto max-w-lg">
        <p className="text-center text-[0.7rem] font-semibold tracking-[0.06em] text-wine/70 uppercase">
          {phase === "today" ? "It’s finally here" : phase === "after" ? "Her day has come" : "The lanterns are counting down to her day"}
        </p>
        <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-live="off">
          {units.map((u) => (
            <div key={u.label} className="glass-light -mx-1 text-center">
              <span className="sr-only">{u.value ?? ""}</span>
              <span aria-hidden className="relative block h-10 overflow-hidden font-display text-2xl leading-10 text-wine tabular-nums sm:h-14 sm:text-4xl sm:leading-14">
                <AnimatePresence initial={false}>
                  <motion.span
                    key={u.value ?? "--"}
                    className="absolute inset-0"
                    initial={{ y: "80%", opacity: 0, filter: "blur(8px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={{ y: "-80%", opacity: 0, filter: "blur(8px)" }}
                    transition={{ duration: 0.55, ease: [0.2, 0.9, 0.3, 1] }}
                  >
                    {u.value === undefined ? "--" : String(u.value).padStart(2, "0")}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="mt-2 block text-[0.7rem] font-semibold tracking-[0.06em] text-ink/60 uppercase">
                {u.label}
              </span>
            </div>
          ))}
        </div>
        {phase === "today" && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="glass-light mt-5 px-4 py-4 text-center"
          >
            <p className="text-2xl text-wine sm:text-3xl">Today is My Love’s birthday!</p>
            <button
              type="button"
              onClick={() => confetti.current?.burst()}
              className="mt-4 inline-flex min-h-11 items-center bg-wine px-6 text-xs font-semibold tracking-[0.06em] text-cream uppercase transition hover:bg-ink"
            >
              Cast more starlight
            </button>
          </motion.div>
        )}
        {phase === "after" && (
          <p className="mt-5 text-center text-xl text-wine">Thank you for celebrating My Love with us</p>
        )}
      </div>
    </div>
  );
}
