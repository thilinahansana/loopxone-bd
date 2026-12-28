"use client";

import { useMemo } from "react";
import { AsciiCanvas, CELL_ASPECT, type Scene } from "@/components/ascii/AsciiCanvas";
import { blockText } from "@/components/ascii/font";

const COLS = 54;
const ENV_ROWS = 18;
/** Empty rows above the envelope for the flap and the letter to rise into. */
const HEADROOM = 11;
const ROWS = ENV_ROWS + HEADROOM;
const MID = (COLS - 1) / 2;
const FLAP = 10;

const C = {
  edge: "#c6a16b",
  body: "#6b2c3c",
  fold: "#a37a4a",
  lining: "#8a3a4b",
  inside: "#160a10",
  front: "#2b1119",
  sheet: "#fbf3e6",
  paper: "#a8834f",
  ink: "#6b2737",
  rule: "#c9b28c",
  shine: "#fff3dc",
  seal: "#d8949b",
};

const ease = (v: number) => {
  const k = Math.min(1, Math.max(0, v));
  return k * k * (3 - 2 * k);
};

const SEAL = [" .---. ", "(  L  )", " '---' "];

/**
 * An envelope drawn with characters. `open` breaks the seal, folds the flap
 * back and slides the letter up out of the pocket. The letter's lower part
 * always stays behind the pocket, so the opening is never empty.
 * `title` is set in block letters (up to about 8), `note` below it.
 */
export function Envelope({ open, title: heading, note }: { open: boolean; title: string; note: string }) {
  const scene = useMemo<Scene>(() => {
    const title = blockText(heading);
    let openedAt: number | null = null;
    return (g, t) => {
      if (open) openedAt ??= t;
      const since = openedAt === null ? 0 : g.still ? 60 : t - openedAt;
      const top = HEADROOM;
      const bottom = ROWS - 1;
      // 1 = closed, 0 = edge-on, -1 = folded back.
      const flap = 1 - 2 * ease(since / 0.9);
      const rise = Math.round(ease((since - 0.8) / 1.1) * 9);
      /** Row where the front pocket starts at column x. */
      const pocket = (x: number) => top + (1 - Math.abs(x - MID) / MID) * (FLAP - 1);

      // Inside of the envelope
      for (let y = top + 1; y < bottom; y++) for (let x = 1; x < COLS - 1; x++) g.back(x, y, C.inside);

      // Flap folded back: stands up behind the letter, wide at the fold
      if (flap < -0.05) {
        const h = -flap * FLAP;
        for (let x = 0; x < COLS; x++) {
          const tip = top - (1 - Math.abs(x - MID) / MID) * h;
          for (let y = Math.ceil(tip); y < top; y++) if ((x + y * 2) % 4 === 0) g.put(x, y, ":", C.lining);
          g.put(x, tip, x < MID ? "/" : "\\", C.edge);
        }
      }

      // Letter
      const lt = top + 1 - rise;
      for (let y = lt; y < bottom; y++) {
        for (let x = 5; x <= COLS - 6; x++) {
          if (y > pocket(x)) continue;
          g.back(x, y, C.sheet);
          const side = x === 5 || x === COLS - 6;
          const row = y - lt;
          if (row === 0) g.put(x, y, side ? "." : "-", C.paper);
          else if (side) g.put(x, y, "|", C.paper);
          else if (row > 10 && row % 2 === 0 && x % 2 === 0) g.put(x, y, ".", C.rule);
          else g.put(x, y, " ", C.paper);
        }
      }
      const typed = openedAt === null ? 0 : Math.floor((since - 1.2) * 34);
      title.forEach((row, i) => {
        const x0 = Math.round(MID - (row.length - 1) / 2);
        for (let c = 0; c < Math.min(typed, row.length); c++) if (row[c] === "#") g.put(x0 + c, lt + 2 + i, "#", C.ink);
      });
      const nx = Math.round(MID - (note.length - 1) / 2);
      g.text(nx, lt + 8, note.slice(0, Math.max(0, typed - 44)), C.ink);

      // Front pocket
      for (let x = 0; x < COLS; x++) {
        const start = pocket(x);
        const seam = bottom - (1 - Math.abs(x - MID) / MID) * (ENV_ROWS - FLAP - 1);
        for (let y = Math.ceil(start); y < bottom; y++) {
          g.back(x, y, C.front);
          g.put(x, y, y > seam ? ((x + y) % 2 ? "." : " ") : (x * 3 + y) % 5 === 0 ? "." : " ", C.body);
        }
        g.put(x, seam, x < MID ? "/" : "\\", C.fold);
        g.put(x, start, x < MID ? "\\" : "/", C.edge);
      }

      // Flap still closed, covering the opening
      if (flap > 0.05) {
        const h = flap * FLAP;
        for (let x = 0; x < COLS; x++) {
          const tip = top + (1 - Math.abs(x - MID) / MID) * h;
          for (let y = top + 1; y < tip; y++) g.back(x, y, C.front);
          for (let y = top + 1; y < tip; y++) g.put(x, y, (x + y * 2) % 4 === 0 ? ":" : " ", C.lining);
          g.put(x, tip, x < MID ? "\\" : "/", C.edge);
        }
      }

      // Frame: the top edge only shows while the letter is not in front of it
      for (let y = top + 1; y < bottom; y++) {
        g.put(0, y, "|", C.edge);
        g.put(COLS - 1, y, "|", C.edge);
      }
      for (let x = 0; x < COLS; x++) {
        const corner = x === 0 || x === COLS - 1;
        g.put(x, bottom, corner ? "+" : "=", C.edge);
        if (!rise || x < 5 || x > COLS - 6) g.put(x, top, corner ? "+" : "-", C.edge);
      }

      // Seal: whole, then flying apart
      const sy = top + FLAP - 1;
      if (!open) {
        const glint = Math.floor(t * 3) % 9;
        SEAL.forEach((row, i) => g.text(MID - 3, sy + i - 1, row, glint === i ? C.shine : C.seal));
      } else if (since < 0.8) {
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          const d = since * 15;
          g.put(MID + (Math.cos(a) * d) / CELL_ASPECT, sy + Math.sin(a) * d * 0.7 + since * since * 8, "*+.'"[i % 4], C.seal);
        }
      }
    };
  }, [heading, note, open]);

  return (
    <div className="relative mx-auto w-full max-w-[25rem]">
      <p className="sr-only">{heading}, {note}</p>
      <AsciiCanvas scene={scene} cols={COLS} rows={ROWS} fps={24} stillAt={0} />
    </div>
  );
}
