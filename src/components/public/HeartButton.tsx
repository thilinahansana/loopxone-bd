"use client";

import { useEffect, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import { heartWish } from "@/app/birthday/wishes/actions";

const KEY = "sudu-hearted-wishes";

function readHearted(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** One heart per wish per browser; the server also rate-limits. */
export function HeartButton({ wishId, initial }: { wishId: string; initial: number }) {
  const [count, setCount] = useState(initial);
  const [hearted, setHearted] = useState(false);
  const [burst, setBurst] = useState(0);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setHearted(readHearted().includes(wishId));
  }, [wishId]);

  const click = () => {
    if (hearted || pending) return;
    setHearted(true);
    setCount((c) => c + 1);
    setBurst((b) => b + 1);
    window.localStorage.setItem(KEY, JSON.stringify([...readHearted(), wishId].slice(-500)));
    startTransition(async () => {
      const res = await heartWish(wishId).catch(() => ({ ok: false as const, hearts: undefined }));
      if (res.ok && typeof res.hearts === "number") setCount(res.hearts);
      else {
        setCount((c) => Math.max(initial, c - 1));
      }
    });
  };

  return (
    <button
      type="button"
      onClick={click}
      aria-pressed={hearted}
      aria-label={hearted ? `You sent a heart. ${count} hearts` : `Send a heart. ${count} hearts`}
      className={`relative inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold tabular-nums transition ${
        hearted ? "bg-rose-soft/15 text-[#a3394d]" : "text-ink/50 hover:bg-blush/60 hover:text-wine"
      }`}
    >
      <span className="relative">
        <Heart className={`size-4 transition ${hearted ? "scale-110 fill-[#c9566b] text-[#c9566b]" : ""}`} aria-hidden />
        <AnimatePresence>
          {burst > 0 && (
            <motion.span
              key={burst}
              aria-hidden
              initial={{ opacity: 1, y: 0, scale: 0.6 }}
              animate={{ opacity: 0, y: -26, scale: 1.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute left-0 top-0 text-[#c9566b]"
            >
              <Heart className="size-4 fill-current" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      {count}
    </button>
  );
}
