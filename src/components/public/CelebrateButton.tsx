"use client";

import { useRef } from "react";
import { PartyPopper } from "@/components/ui/icons";
import { Confetti, type ConfettiHandle } from "@/components/animations/Confetti";

export function CelebrateButton() {
  const confetti = useRef<ConfettiHandle>(null);
  return (
    <>
      <Confetti ref={confetti} />
      <button
        type="button"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          confetti.current?.burst(r.left + r.width / 2, r.top);
        }}
        className="inline-flex min-h-12 items-center gap-2 border border-wine/25 bg-white/10 px-6 text-xs font-semibold tracking-[0.06em] text-wine uppercase transition hover:border-wine/50 hover:bg-white/20"
      >
        <PartyPopper className="size-4" aria-hidden />
        Celebrate
      </button>
    </>
  );
}
