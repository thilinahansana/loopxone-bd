"use client";

import { motion } from "framer-motion";
import { WaxSeal } from "@/components/ui/Illustrations";

/**
 * Burgundy envelope with a gold edge. `open` breaks the seal, folds the flap
 * back (showing its lining) and slides the letter (children) up out of the pocket.
 *
 * Layers, back to front:
 *   back panel → opened flap → letter → front pocket → closed flap → seal
 * The letter is taller than it looks: its lower part always stays tucked
 * inside the pocket, so no gap opens under it when it slides up.
 */
export function Envelope({ open, children }: { open: boolean; children?: React.ReactNode }) {
  const ease = [0.65, 0, 0.35, 1] as const;

  return (
    <div className="relative mx-auto aspect-[3/2] w-full max-w-[22rem] [perspective:1400px] sm:max-w-[26rem]">
      {/* Glow */}
      <div aria-hidden className="absolute inset-[-18%] -z-10 rounded-full bg-gold/15 blur-3xl animate-glow" />

      {/* Back panel (the inside of the envelope) */}
      <div className="absolute inset-0 rounded-[10px] bg-gradient-to-b from-[#24101a] to-[#160a10] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-gold/30" />

      {/* Flap: outside face while closed, lining once folded back */}
      <motion.div
        initial={false}
        animate={{ rotateX: open ? 180 : 0, zIndex: open ? 5 : 25 }}
        transition={{ duration: 0.9, ease, zIndex: { delay: open ? 0.45 : 0, duration: 0 } }}
        style={{ transformOrigin: "top center", transformStyle: "preserve-3d" }}
        className="absolute inset-x-0 top-0 h-[62%]"
      >
        <svg viewBox="0 0 300 124" preserveAspectRatio="none" className="absolute inset-0 h-full w-full [backface-visibility:hidden]" aria-hidden>
          <defs>
            <linearGradient id="env-flap" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5a2232" />
              <stop offset="100%" stopColor="#3a1621" />
            </linearGradient>
          </defs>
          <path d="M0 0 L300 0 L150 124 Z" fill="url(#env-flap)" />
          <path d="M1.5 1 L150 122 L298.5 1" fill="none" stroke="url(#env-gold)" strokeWidth="1.2" opacity="0.85" />
        </svg>
        <svg
          viewBox="0 0 300 124"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full [backface-visibility:hidden] [transform:rotateX(180deg)]"
          aria-hidden
        >
          <defs>
            <linearGradient id="env-lining" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#6e2c3d" />
              <stop offset="100%" stopColor="#4a1b28" />
            </linearGradient>
            <pattern id="env-lining-dots" width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="5" cy="5" r="0.9" fill="#e3c99a" opacity="0.18" />
            </pattern>
          </defs>
          {/* Drawn upside down on purpose: this face is flipped once by its own
              rotateX(180deg) and again when the flap folds open, so it ends up
              wide at the fold and pointing up, like the real inside of the flap. */}
          <path d="M0 124 L300 124 L150 0 Z" fill="url(#env-lining)" />
          <path d="M0 124 L300 124 L150 0 Z" fill="url(#env-lining-dots)" />
          <path d="M1.5 123 L150 2 L298.5 123" fill="none" stroke="url(#env-gold)" strokeWidth="1.2" opacity="0.85" />
        </svg>
      </motion.div>

      {/* The letter. Clipped at the envelope's bottom edge only, so it can rise above the top. */}
      <div className="absolute inset-0 z-10 [clip-path:inset(-200%_0_0_0_round_10px)]">
        <motion.div
          initial={false}
          animate={{ y: open ? "-40%" : "0%" }}
          transition={{ duration: 1.2, delay: open ? 0.75 : 0, ease }}
          className="absolute inset-x-[6%] top-[6%] h-[130%] rounded-md bg-gradient-to-b from-[#fdf7ec] via-[#f7ecda] to-[#efe0c8] px-5 pt-5 text-center text-burgundy shadow-[0_-12px_30px_-18px_rgba(0,0,0,0.55)]"
        >
          {children}
          {/* Faint ruled lines on the part that stays in the pocket */}
          <div aria-hidden className="absolute inset-x-6 bottom-6 top-[45%] bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_17px,rgba(143,108,60,0.16)_17px,rgba(143,108,60,0.16)_18px)]" />
        </motion.div>
      </div>

      {/* Front pocket: side flaps meet below the opening, bottom flap overlaps them */}
      <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-0 z-20 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="env-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8f6c3c" />
            <stop offset="50%" stopColor="#f4e2bf" />
            <stop offset="100%" stopColor="#8f6c3c" />
          </linearGradient>
          <linearGradient id="env-side-l" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3d1622" />
            <stop offset="100%" stopColor="#4d1d2b" />
          </linearGradient>
          <linearGradient id="env-side-r" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#3d1622" />
            <stop offset="100%" stopColor="#4d1d2b" />
          </linearGradient>
          <linearGradient id="env-bottom" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#2a0f17" />
            <stop offset="100%" stopColor="#521f2e" />
          </linearGradient>
        </defs>
        {/* Side flaps run down to the bottom centre so nothing shows between them and the bottom flap */}
        <path d="M0 0 L150 112 L150 200 L0 200 Z" fill="url(#env-side-l)" />
        <path d="M300 0 L150 112 L150 200 L300 200 Z" fill="url(#env-side-r)" />
        <path d="M0 200 L150 124 L300 200 Z" fill="url(#env-bottom)" />
        {/* Fold lines and outer edge (sides + bottom only, never across the letter) */}
        <path d="M0.8 0.8 L150 112 L299.2 0.8" fill="none" stroke="url(#env-gold)" strokeWidth="1" opacity="0.55" />
        <path d="M1 199 L150 124 L299 199" fill="none" stroke="url(#env-gold)" strokeWidth="1" opacity="0.65" />
        <path d="M1 1 L1 191 Q1 199 9 199 L291 199 Q299 199 299 191 L299 1" fill="none" stroke="url(#env-gold)" strokeWidth="1.2" opacity="0.6" />
      </svg>

      {/* Wax seal */}
      <div className="absolute left-1/2 top-[62%] z-40 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          initial={false}
          animate={open ? { scale: 1.3, opacity: 0, rotate: -25, y: -10 } : { scale: 1, opacity: 1, rotate: 0, y: 0 }}
          transition={{ duration: 0.55, ease }}
          className="drop-shadow-[0_8px_16px_rgba(0,0,0,0.55)]"
        >
          <WaxSeal size={76} />
        </motion.div>
      </div>
    </div>
  );
}
