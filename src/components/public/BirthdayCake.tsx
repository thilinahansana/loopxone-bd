"use client";

import { useMemo } from "react";
import { AsciiCanvas, type Scene } from "@/components/ascii/AsciiCanvas";

const COLS = 46;
const ROWS = 27;
const CANDLES = [15, 19, 23, 27, 31];
const FLAMES = [
  [" ) ", "(_)"],
  [" ( ", "(_)"],
  [" ' ", "(,)"],
  [" , ", "(;)"],
];

type Tier = { x0: number; x1: number; y0: number; y1: number };
const TIERS: Tier[] = [
  { x0: 12, x1: 34, y0: 9, y1: 13 },
  { x0: 7, x1: 39, y0: 13, y1: 18 },
  { x0: 2, x1: 44, y0: 18, y1: 24 },
];

/** Three-tier cake with flickering candles that light one after another. */
export function BirthdayCake({
  className = "",
  lit = true,
  tone = "night",
}: {
  className?: string;
  lit?: boolean;
  tone?: "paper" | "night";
}) {
  const scene = useMemo<Scene>(() => {
    const c =
      tone === "paper"
        ? { line: "#6b2737", cream: "#c98a8f", crumb: "#d9a9a4", gold: "#9a6f2c", candle: "#b0586a", flame: "#d9801f", glow: "rgba(217,128,31,0.45)" }
        : { line: "#e8b4b0", cream: "#f4e9dc", crumb: "#8a3a4b", gold: "#c6a16b", candle: "#f3d3d1", flame: "#ffd27a", glow: "rgba(255,210,122,0.4)" };
    let litAt: number | null = null;

    return (g, t) => {
      if (lit) litAt ??= t;

      for (const [i, tier] of TIERS.entries()) {
        for (let y = tier.y0; y <= tier.y1; y++) {
          for (let x = tier.x0; x <= tier.x1; x++) {
            const edge = x === tier.x0 || x === tier.x1;
            if (y === tier.y0) g.put(x, y, edge ? "." : "-", c.line);
            else if (y === tier.y1) g.put(x, y, edge ? "'" : "-", c.line);
            else if (edge) g.put(x, y, "|", c.line);
            else if (y === tier.y0 + 1) {
              // Icing drips in a slow wave.
              g.put(x, y, Math.sin(x * 0.9 + i + Math.floor(t * 3) * 0.35) > 0 ? "u" : "v", c.cream);
            } else if (y === tier.y1 - 1) g.put(x, y, (x + i) % 4 === 0 ? "o" : "=", c.gold);
            else if ((x * 5 + y * 3) % 7 === 0) g.put(x, y, "*", c.crumb);
            else if ((x + y) % 2 === 0) g.put(x, y, ".", c.crumb);
          }
        }
      }
      for (let x = 0; x < g.cols; x++) g.put(x, 25, x === 0 ? "\\" : x === g.cols - 1 ? "/" : "_", c.gold);
      g.text(5, 26, "'".padEnd(g.cols - 11, "=") + "'", c.gold);

      CANDLES.forEach((x, i) => {
        for (let y = 5; y <= 8; y++) g.put(x, y, (y + Math.floor(t * 2)) % 2 ? "/" : "|", c.candle);
        if (litAt === null || (!g.still && t < litAt + i * 0.25)) {
          g.put(x, 4, ",", c.line);
          return;
        }
        const frame = FLAMES[Math.floor(t * 7 + i * 1.7) % FLAMES.length];
        g.text(x - 1, 3, frame[0], c.flame);
        g.text(x - 1, 4, frame[1], c.flame);
        // Sparks drift up from each flame.
        const rise = (t * 1.6 + i * 0.77) % 3;
        g.put(x + Math.round(Math.sin(t * 2 + i) * 0.8), 2 - Math.floor(rise), rise < 1.5 ? "'" : ".", c.glow);
      });
    };
  }, [tone, lit]);

  return (
    <div role="img" aria-label="A three-tier birthday cake with lit candles" className={className}>
      <AsciiCanvas scene={scene} cols={COLS} rows={ROWS} fps={12} stillAt={3} />
    </div>
  );
}
