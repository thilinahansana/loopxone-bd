"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { blockText } from "@/components/ascii/font";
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
          {phase === "today" ? "It’s finally here" : phase === "after" ? "Her day has come" : "Counting down to her day"}
        </p>
        <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-live="off">
          {units.map((u) => (
            <div key={u.label} className="glass-light py-2 text-center sm:py-4">
              <span className="sr-only">{u.value ?? ""}</span>
              <span aria-hidden className="ascii-art mx-auto w-max text-[0.6rem] leading-[0.8] text-wine sm:text-base sm:leading-[0.8]">
                {blockText(u.value === undefined ? "--" : String(u.value).padStart(2, "0")).join("\n")}
              </span>
              <span className="mt-2 block text-[0.7rem] font-semibold tracking-[0.06em] text-ink/55 uppercase sm:text-[0.7rem]">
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
            <p className="text-2xl text-wine sm:text-3xl">Today is My Love’s birthday! {"\\o/"}</p>
            <button
              type="button"
              onClick={() => confetti.current?.burst()}
              className="mt-4 inline-flex min-h-11 items-center bg-wine px-6 text-xs font-semibold tracking-[0.06em] text-cream uppercase transition hover:bg-ink"
            >
              Throw more confetti
            </button>
          </motion.div>
        )}
        {phase === "after" && (
          <p className="mt-5 text-center text-xl text-wine">Thank you for celebrating My Love with us {"<3"}</p>
        )}
      </div>
    </div>
  );
}
