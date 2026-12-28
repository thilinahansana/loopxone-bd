"use client";

import { Heart } from "@/components/ui/icons";
import { blockText } from "@/components/ascii/font";
import { REASON_CATEGORY_LABELS } from "@/lib/store/types";
import type { Reason } from "@/lib/data/private";

/** A single flip card: gold number on the front, the reason on the back. */
export function ReasonCard({
  reason,
  flipped,
  onFlip,
  onFavorite,
  large = false,
}: {
  reason: Reason;
  flipped: boolean;
  onFlip: () => void;
  onFavorite: () => void;
  large?: boolean;
}) {
  return (
    <div className={`flip-card ${large ? "h-80 sm:h-96" : "h-52"}`} data-flipped={flipped}>
      <div className="flip-inner">
        <button
          type="button"
          onClick={onFlip}
          aria-label={`Reveal reason number ${reason.number}`}
          aria-hidden={flipped}
          tabIndex={flipped ? -1 : 0}
          className="flip-face glass-dark flex flex-col items-center justify-center text-center transition"
        >
          <span className={`text-gold-gradient font-serif font-light leading-none `}>
            <span className="sr-only">{reason.number}</span>
            <span aria-hidden className={`ascii-art leading-[0.8] ${large ? "text-2xl" : "text-sm"}`}>{blockText(String(reason.number)).join("\n")}</span>
          </span>
          <span className="mt-3 px-3 text-[0.7rem] font-semibold tracking-[0.06em] text-ivory/45 uppercase">
            {REASON_CATEGORY_LABELS[reason.category]}
          </span>
          {reason.favorite && <Heart className="absolute right-3 top-3 size-3.5 fill-rose-soft text-rose-soft" aria-label="Favourite" />}
        </button>

        <div
          className="flip-face flip-back flex flex-col sheet p-2 text-left"
          aria-hidden={!flipped}
        >
          <div className="flex items-center justify-between">
            <span className="font-serif text-lg text-[#8f6c3c]">#{reason.number}</span>
            <button
              type="button"
              onClick={onFavorite}
              tabIndex={flipped ? 0 : -1}
              aria-pressed={reason.favorite}
              aria-label={reason.favorite ? "Remove from favourites" : "Add to favourites"}
              className="grid size-9 place-items-center text-rose-deep transition hover:bg-rose-deep/10"
            >
              <Heart className={`size-4 ${reason.favorite ? "fill-rose-soft text-rose-soft" : ""}`} />
            </button>
          </div>
          <button
            type="button"
            onClick={onFlip}
            tabIndex={flipped ? 0 : -1}
            className="mt-1 flex-1 overflow-y-auto text-left"
            aria-label="Flip back"
          >
            <p className={`font-serif leading-snug text-[#3b2026] italic ${large ? "text-xl sm:text-2xl" : "text-sm"} ${reason.placeholder ? "opacity-70" : ""}`}>
              {reason.text}
            </p>
          </button>
          <span className="text-[0.7rem] font-semibold tracking-[0.06em] text-[#8f6c3c]/70 uppercase">
            {REASON_CATEGORY_LABELS[reason.category]}
          </span>
        </div>
      </div>
    </div>
  );
}
