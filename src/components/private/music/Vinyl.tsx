"use client";

import { useMemo } from "react";
import { AsciiCanvas, CELL_ASPECT, type Scene } from "@/components/ascii/AsciiCanvas";

const COLS = 62;
const ROWS = 32;

/** A record of characters that turns, with an equaliser, while music plays. */
export function Vinyl({ artworkUrl, spinning }: { artworkUrl?: string | null; spinning: boolean }) {
  const scene = useMemo<Scene>(
    () => (g, t) => {
      const cx = 27;
      const cy = 14;
      const R = 13.5;
      const turn = t * 1.6;
      for (let y = 0; y < 29; y++) {
        for (let x = 0; x < g.cols; x++) {
          const dx = (x - cx) * CELL_ASPECT;
          const dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r > R) continue;
          const a = Math.atan2(dy, dx) - turn;
          if (r > R - 0.8) g.put(x, y, "o", "#8f6c3c");
          else if (r < 0.7) g.put(x, y, "O", "#fff3dc");
          else if (r < 4.6) g.put(x, y, r > 3.9 ? "=" : Math.sin(a * 3) > 0.2 ? "%" : ":", r > 3.9 ? "#c6a16b" : "#b86f78");
          else {
            // Two bands of light sweep around the grooves.
            const shine = Math.cos(a * 2);
            const ch = Math.floor(r * 1.2) % 2 ? "." : shine > 0.6 ? "+" : ":";
            g.put(x, y, ch, shine > 0.8 ? "#e3c99a" : shine > 0.3 ? "#8a6a6f" : "#54353e");
          }
        }
      }
      // Tonearm
      for (let i = 0; i < 13; i++) g.put(56 - i * (spinning ? 0.72 : 0.15), 1 + i * 1.05, i === 12 ? "V" : spinning ? "/" : "|", "#e3c99a");
      g.text(54, 0, "(O)", "#e3c99a");
      // Equaliser
      for (let x = 0; x < g.cols; x += 2) {
        const h = spinning ? Math.abs(Math.sin(t * 3.1 + x * 0.7) * Math.cos(t * 1.7 + x * 0.23)) * 2.6 : 0;
        for (let k = 0; k <= h; k++) g.put(x, ROWS - 1 - k, spinning ? "|" : "_", k > 1 ? "#e3c99a" : "#b86f78");
      }
    },
    [spinning],
  );

  return (
    <div className="relative mx-auto w-full max-w-[26rem]">
      <AsciiCanvas scene={scene} cols={COLS} rows={ROWS} fps={16} running={spinning} />
      {artworkUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated media
        <img
          src={artworkUrl}
          alt=""
          className="absolute aspect-square w-[15%] -translate-x-1/2 -translate-y-1/2 object-cover [clip-path:circle(50%)]"
          style={{ left: `${(27.5 / COLS) * 100}%`, top: `${(14.5 / ROWS) * 100}%` }}
        />
      )}
    </div>
  );
}
