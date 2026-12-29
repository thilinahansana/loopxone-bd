"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Starfield } from "@/components/animations/Starfield";

const PALETTES = [
  { side: "#4a3479", light: "#8a6fbb", trim: "#f6d399" },
  { side: "#1f5563", light: "#4f9aa3", trim: "#f6d399" },
  { side: "#7b3f56", light: "#c0758f", trim: "#ffe2b0" },
  { side: "#7a4d25", light: "#cf9450", trim: "#fff0cf" },
];

/** A travelling chest under a charm. Opening it lifts the lid and lets the light out. */
export function GiftBox({ variant, open, locked }: { variant: number; open: boolean; locked: boolean }) {
  const reduce = useReducedMotion();
  const p = PALETTES[variant % PALETTES.length];
  const id = `chest-${variant}`;
  return (
    <motion.div
      className="relative mx-auto w-full max-w-60"
      animate={reduce || locked ? undefined : { y: [0, -7, 0], rotate: [0, 0.7, 0] }}
      transition={{ duration: 5 + variant * 0.6, repeat: Infinity, ease: "easeInOut" }}
    >
      {open && <Starfield count={22} seed={variant + 40} className="!-top-12 !bottom-1/2" />}
      <svg aria-hidden viewBox="0 0 240 200" className="relative w-full overflow-visible">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={p.light} />
            <stop offset="1" stopColor={p.side} />
          </linearGradient>
          <radialGradient id={`${id}-light`} cx=".5" cy="1" r=".95">
            <stop offset="0" stopColor="#fff6df" />
            <stop offset=".35" stopColor="#ffc46b" stopOpacity=".65" />
            <stop offset="1" stopColor="#ffc46b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="190" rx="98" ry="9" fill="#000" opacity=".35" />
        <motion.path
          d="M44 92 6-34h228L196 92Z"
          fill={`url(#${id}-light)`}
          initial={false}
          animate={{ opacity: open ? 1 : 0 }}
          transition={{ duration: 1.1, delay: open ? 0.25 : 0 }}
        />
        <path d="M34 92h172v14H34Z" fill="#140d24" />
        <motion.g
          initial={false}
          animate={open ? { y: -58, rotate: -9 } : { y: 0, rotate: 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 11 }}
        >
          <path d="M28 96V78c0-32 40-46 92-46s92 14 92 46v18Z" fill={`url(#${id})`} stroke={p.trim} strokeWidth="2.5" />
          <path d="M66 96V44M174 96V44" stroke={p.trim} strokeWidth="7" opacity=".85" />
          <path d="M120 44l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill={p.trim} />
        </motion.g>
        <path d="M30 98h180l-7 84q-1 6-7 6H44q-6 0-7-6Z" fill={`url(#${id})`} stroke={p.trim} strokeWidth="2.5" />
        <path d="M66 98l4 90M174 98l-4 90" stroke={p.trim} strokeWidth="7" opacity=".85" />
        <path d="M84 170c12-26 24 8 36-12s24 14 36-10" fill="none" stroke={p.trim} strokeWidth="1.6" opacity=".6" />
        <motion.g initial={false} animate={{ opacity: open ? 0 : 1, scale: open ? 0.4 : 1 }}>
          <path d="M103 92h34v26q0 9-9 9h-16q-9 0-9-9Z" fill={p.trim} />
          {locked ? (
            <>
              <path d="M110 92V80a10 10 0 0 1 20 0v12" fill="none" stroke={p.trim} strokeWidth="5" />
              <path d="M120 101a5 5 0 0 1 3 9l2 9h-10l2-9a5 5 0 0 1 3-9Z" fill="#2a1d3a" />
            </>
          ) : (
            <path d="M120 120c-9-7-10-9-10-12 0-5 7-5 10-1 3-4 10-4 10 1 0 3-1 5-10 12Z" fill="#7b3f86" />
          )}
        </motion.g>
      </svg>
    </motion.div>
  );
}
