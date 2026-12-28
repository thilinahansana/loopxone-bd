"use client";

import { useMemo } from "react";
import { AsciiCanvas, type Scene } from "@/components/ascii/AsciiCanvas";

const COLS = 36;
const ROWS = 20;
const MID = 17;
const PALETTES = [
  { box: "#b0586a", fill: "#7a2f40", back: "#33131c", ch: ":" },
  { box: "#e8b4b0", fill: "#a8757a", back: "#4a2a30", ch: "." },
  { box: "#c6a16b", fill: "#7d5f38", back: "#2f2314", ch: "+" },
  { box: "#f4e9dc", fill: "#8f8174", back: "#3a322d", ch: "'" },
];
const RIBBON = "#e3c99a";
const BOW = [" .-.   .-. ", "(   \\ /   )", " '-._X_.-' "];

/** A wrapped box. Opening lifts the lid away and lets the light out. */
export function GiftBox({ variant, open, locked }: { variant: number; open: boolean; locked: boolean }) {
  const scene = useMemo<Scene>(() => {
    const p = PALETTES[variant % PALETTES.length];
    let openedAt: number | null = null;
    return (g, t) => {
      if (open) openedAt ??= t;
      const k = openedAt === null ? 0 : g.still ? 1 : Math.min(1, (t - openedAt) / 0.9);

      // Light rising out of the box
      if (k > 0.25) {
        for (let i = 0; i < 26; i++) {
          const life = (t * 0.55 + i * 0.137) % 1;
          const spread = ((i * 7) % 13) - 6;
          g.put(MID + spread * (0.6 + life * 1.5), 10 - life * 10, "*+:.'"[(i + Math.floor(t * 5)) % 5], life < 0.5 ? "#fff3dc" : RIBBON);
        }
      }

      for (let y = 11; y < ROWS; y++) {
        for (let x = 4; x <= 30; x++) {
          g.back(x, y, p.back);
          const edge = x === 4 || x === 30;
          if (y === ROWS - 1) g.put(x, y, edge ? "+" : "-", p.box);
          else if (edge) g.put(x, y, "|", p.box);
          else if (Math.abs(x - MID) <= 1) g.put(x, y, "#", RIBBON);
          else if ((x + y * 2) % 4 === 0) g.put(x, y, p.ch, p.fill);
        }
      }

      const lift = Math.round(k * k * 13);
      const slide = Math.round(k * 7);
      if (k < 1) {
        for (let y = 8; y <= 10; y++) {
          for (let x = 2; x <= 32; x++) {
            const edge = x === 2 || x === 32;
            const ch = y === 9 ? (edge ? "|" : Math.abs(x - MID) <= 1 ? "#" : " ") : edge ? "+" : "-";
            g.back(x + slide, y - lift, p.back);
            g.put(x + slide, y - lift, ch, Math.abs(x - MID) <= 1 ? RIBBON : p.box);
          }
        }
        const wiggle = openedAt === null && !locked && t % 4 < 0.4 ? (Math.floor(t * 12) % 2 ? 1 : -1) : 0;
        BOW.forEach((row, i) => g.text(MID - 5 + slide + wiggle, 5 + i - lift, row, RIBBON));
      } else {
        g.text(4, 10, "+".padEnd(26, "-") + "+", p.box);
      }

      if (locked) {
        ["  .--.  ", " .|  |. ", "+------+", "|  <3  |", "+------+"].forEach((row, i) => g.text(MID - 4, 12 + i, row, "#fff3dc"));
      }
    };
  }, [variant, open, locked]);

  return (
    <div className="mx-auto w-full max-w-60">
      <AsciiCanvas scene={scene} cols={COLS} rows={ROWS} fps={16} stillAt={1} />
    </div>
  );
}
