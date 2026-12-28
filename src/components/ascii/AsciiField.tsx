"use client";

import { useCallback } from "react";
import { AsciiCanvas, CELL_ASPECT, type Scene } from "@/components/ascii/AsciiCanvas";

const RAMP = " .:-=+*";

/** How far a point is from the heart's notch, measured in heart outlines. */
function heartRadius(x: number, y: number): number {
  // Polar heart curve; the constant softens the notch.
  const s = Math.sin(Math.atan2(y, x));
  const outline = 2 - 2 * s + (s * Math.sqrt(Math.sqrt(Math.max(0, 1 - s * s)))) / (s + 1.4);
  return Math.hypot(x, y) / (outline * 0.42 + 0.16);
}

/**
 * The backdrop of both worlds: heart-shaped waves of characters travelling
 * outwards, bending around the pointer. Kept faint so text stays readable.
 */
export function AsciiField({ tone, className = "" }: { tone: "paper" | "night"; className?: string }) {
  const scene = useCallback<Scene>(
    (g, t, pointer) => {
      const color = tone === "paper" ? "rgba(107,39,55,0.13)" : "rgba(198,120,132,0.2)";
      const hot = tone === "paper" ? "rgba(107,39,55,0.4)" : "rgba(227,201,154,0.6)";
      const cx = g.cols / 2;
      const cy = g.rows * 0.3;
      const unit = Math.min(g.cols * CELL_ASPECT, g.rows) * 0.24;
      for (let y = 0; y < g.rows; y++) {
        for (let x = 0; x < g.cols; x++) {
          const hx = ((x - cx) * CELL_ASPECT) / unit;
          const hy = (cy - y) / unit;
          let v = Math.sin(heartRadius(hx, hy) * 4.2 - t * 1.1) * 0.6 + Math.sin(x * 0.06 + t * 0.3) * Math.cos(y * 0.11 - t * 0.2) * 0.4;
          let near = 0;
          if (pointer) {
            const d = Math.hypot((x - pointer.x) * CELL_ASPECT, y - pointer.y);
            near = Math.max(0, 1 - d / 7);
            v += near * Math.sin(d * 1.4 - t * 6) * 0.9;
          }
          if (v < 0.22) continue;
          const ch = RAMP[Math.min(RAMP.length - 1, 1 + Math.floor((v - 0.22) * 7.5))];
          g.put(x, y, ch, near > 0.25 ? hot : color);
        }
      }
    },
    [tone],
  );

  return <AsciiCanvas scene={scene} cell={17} fps={12} stillAt={2} living={false} className={`pointer-events-none h-full w-full ${className}`} />;
}
