"use client";

import { useMemo } from "react";
import { AsciiCanvas, CELL_ASPECT, type Scene } from "@/components/ascii/AsciiCanvas";
import { seededRandom } from "@/lib/random";

const PAPER = { stem: "#5f7046", leaf: "#7b8c5c", core: "#a86a14", ground: "rgba(95,112,70,0.55)", heads: ["#a3263a", "#c4566a", "#6b2737", "#b5651d", "#8a4a7d"] };
const NIGHT = { stem: "#5d7048", leaf: "#7f9563", core: "#ffd27a", ground: "rgba(127,149,99,0.5)", heads: ["#e0364a", "#d8949b", "#e3c99a", "#f0705c", "#c78bd0"] };
const FILL = ".:+oX#@";

const ease = (v: number) => {
  const k = Math.min(1, Math.max(0, v));
  return 1 - (1 - k) ** 3;
};

/** A row of flowers that sprout, open, and sway. They lean away from the pointer. */
export function AsciiGarden({ tone, className = "" }: { tone: "paper" | "night"; className?: string }) {
  const scene = useMemo<Scene>(() => {
    const c = tone === "paper" ? PAPER : NIGHT;
    const rand = seededRandom(20270105);
    const plants = Array.from({ length: 60 }, (_, i) => ({
      x: i * 17 + rand() * 9,
      height: 0.42 + rand() * 0.34,
      radius: 2.2 + rand() * 1.6,
      petals: 5 + Math.floor(rand() * 4),
      color: c.heads[Math.floor(rand() * c.heads.length)],
      delay: rand() * 1.8,
      phase: rand() * 6,
    }));

    return (g, t, pointer) => {
      const ground = g.rows - 1;
      for (let x = 0; x < g.cols; x++) {
        g.put(x, ground, "\"'w,v"[(x * 7) % 5], c.ground);
        if ((x * 13) % 5 < 2) g.put(x, ground - 1, Math.sin(t * 1.5 + x * 0.3) > 0 ? "/" : "|", c.ground);
      }
      for (const p of plants) {
        if (p.x > g.cols + 6) break;
        const age = g.still ? 60 : t - p.delay;
        const grown = ease(age / 1.8);
        const height = Math.round(p.height * g.rows * grown);
        if (height < 1) continue;
        let lean = Math.sin(t * 1.1 + p.phase) * 1.6;
        if (pointer) {
          const d = (p.x - pointer.x) * CELL_ASPECT;
          if (Math.abs(d) < 9 && pointer.y > -4) lean += Math.sign(d || 1) * (1 - Math.abs(d) / 9) * 4;
        }
        const at = (k: number) => p.x + lean * (k / (p.height * g.rows)) ** 2;
        for (let k = 1; k <= height; k++) {
          const bend = at(k + 1) - at(k);
          g.put(at(k), ground - k, bend > 0.25 ? "/" : bend < -0.25 ? "\\" : "|", c.stem);
        }
        if (grown > 0.6) {
          const k = Math.round(height * 0.4);
          g.text(at(k) + 1, ground - k, "_/", c.leaf);
          g.text(at(k + 2) - 2, ground - k - 2, "\\_", c.leaf);
        }

        // The head opens once the stem is up
        const open = ease((age - 1.5) / 1.6);
        const R = p.radius * (0.25 + 0.75 * open);
        const hx = at(height);
        const hy = ground - height - R * 0.6;
        const span = Math.ceil((R * 1.4) / CELL_ASPECT);
        for (let oy = -Math.ceil(R * 1.4); oy <= Math.ceil(R * 1.4); oy++) {
          for (let ox = -span; ox <= span; ox++) {
            const r = Math.hypot(ox * CELL_ASPECT, oy);
            const a = Math.atan2(oy, ox * CELL_ASPECT) + Math.sin(t * 0.7 + p.phase) * 0.15;
            const edge = R * (1 + 0.32 * open * Math.cos(a * p.petals));
            if (r > edge) continue;
            if (r < 0.75 * open) g.put(hx + ox, hy + oy, "@", c.core);
            else g.put(hx + ox, hy + oy, FILL[Math.min(FILL.length - 1, Math.floor((r / edge) * FILL.length))], p.color);
          }
        }
      }
    };
  }, [tone]);

  return (
    <div aria-hidden className={`pointer-events-none h-48 sm:h-60 ${className}`}>
      <AsciiCanvas scene={scene} cell={12} fps={14} stillAt={0} className="h-full w-full" />
    </div>
  );
}
