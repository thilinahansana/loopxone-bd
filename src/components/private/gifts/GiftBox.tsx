"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Lock } from "lucide-react";

const palettes = [
  { body: "from-[#7a2f40] to-[#461c29]", lid: "from-[#8a3a4b] to-[#5a2232]" },
  { body: "from-[#e8b4b0] to-[#c98a8f]", lid: "from-[#f3c4c4] to-[#d79a9a]" },
  { body: "from-[#2b1018] to-[#160e13]", lid: "from-[#3a1621] to-[#211319]" },
  { body: "from-[#f4e9dc] to-[#d8c3a5]", lid: "from-[#fbf3e6] to-[#e3d0b2]" },
];

/** A gift box drawn with CSS: body, golden ribbon, lid and bow. */
export function GiftBox({
  variant,
  open,
  locked,
}: {
  variant: number;
  open: boolean;
  locked: boolean;
}) {
  const reduce = useReducedMotion();
  const p = palettes[variant % palettes.length];

  return (
    <div className="relative mx-auto h-48 w-44 [perspective:800px] sm:h-52 sm:w-48">
      {/* light escaping from the open box */}
      <motion.div
        aria-hidden
        initial={false}
        animate={{ opacity: open ? 1 : 0, scaleY: open ? 1 : 0.2 }}
        transition={{ duration: 0.9, delay: open ? 0.25 : 0 }}
        className="absolute bottom-[45%] left-1/2 h-48 w-40 origin-bottom -translate-x-1/2 bg-[conic-gradient(from_180deg_at_50%_100%,transparent_150deg,rgba(244,226,191,0.75)_170deg,rgba(255,250,235,0.95)_180deg,rgba(244,226,191,0.75)_190deg,transparent_210deg)] blur-[2px]"
      />

      {/* box body */}
      <div className={`absolute bottom-0 left-1/2 h-[62%] w-[86%] -translate-x-1/2 rounded-md bg-gradient-to-br shadow-[0_30px_50px_-20px_rgba(0,0,0,0.8)] ${p.body}`}>
        <span aria-hidden className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-gradient-to-r from-[#a8834f] via-[#f4e2bf] to-[#a8834f]" />
        <span aria-hidden className="absolute inset-0 rounded-md bg-gradient-to-t from-black/20 to-transparent" />
      </div>

      {/* lid + bow */}
      <motion.div
        initial={false}
        animate={
          open
            ? reduce
              ? { y: -40, opacity: 0.4 }
              : { y: -120, x: 30, rotate: 24, opacity: 0 }
            : { y: 0, x: 0, rotate: 0, opacity: 1 }
        }
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-[58%] left-1/2 h-[18%] w-full -translate-x-1/2"
      >
        <div className={`absolute inset-0 rounded-md bg-gradient-to-br shadow-[0_10px_20px_-10px_rgba(0,0,0,0.7)] ${p.lid}`}>
          <span aria-hidden className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-gradient-to-r from-[#a8834f] via-[#f4e2bf] to-[#a8834f]" />
        </div>
        {/* bow */}
        <div aria-hidden className="absolute -top-9 left-1/2 h-10 w-24 -translate-x-1/2">
          <span className="absolute left-0 top-1 h-9 w-11 rotate-[-18deg] rounded-[50%_10%_50%_50%] border-[5px] border-[#c6a16b] bg-[#e3c99a]/30" />
          <span className="absolute right-0 top-1 h-9 w-11 rotate-[18deg] rounded-[10%_50%_50%_50%] border-[5px] border-[#c6a16b] bg-[#e3c99a]/30" />
          <span className="absolute left-1/2 top-4 size-5 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#f4e2bf] to-[#a8834f] shadow" />
        </div>
      </motion.div>

      {locked && (
        <div className="absolute inset-x-0 bottom-[22%] flex justify-center">
          <span className="grid size-12 place-items-center rounded-full border border-gold/50 bg-night/85 text-gold shadow-[0_0_30px_rgba(0,0,0,0.6)] backdrop-blur">
            <Lock className="size-5" aria-hidden />
          </span>
        </div>
      )}
    </div>
  );
}
