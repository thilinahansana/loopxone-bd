"use client";

import { useMemo } from "react";
import { AsciiCanvas, CELL_ASPECT, type Scene } from "@/components/ascii/AsciiCanvas";
import { hash } from "@/components/ascii/scenes/shared";

/** Dark to light. Letters fill the cell, so the flower reads as a solid, lit surface. */
const RAMP = ".`:^\\/|[YTVUXWSZCDEFB";
const STEPS = 32;

/** Colour stops from shadow to highlight. */
const STOPS = [
  [26, 3, 8],
  [92, 8, 18],
  [178, 22, 28],
  [236, 58, 44],
  [255, 138, 120],
  [255, 216, 226],
];

const LEAF_STOPS = [
  [14, 28, 16],
  [38, 66, 36],
  [74, 110, 58],
  [124, 158, 92],
  [186, 208, 146],
];

function ramp(level: number, dim: number, STOPS: number[][]): string {
  const at = level * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(at));
  const f = at - i;
  const [r, g, b] = STOPS[i].map((v, k) => Math.round((v + (STOPS[i + 1][k] - v) * f) * dim));
  return `rgb(${r},${g},${b})`;
}

/** Leaves behind the flower: direction, length and width relative to it. */
const LEAVES = [
  [2.5, 1.62, 0.3],
  [0.62, 1.6, 0.3],
  [3.65, 1.5, 0.25],
  [-0.5, 1.5, 0.25],
  [1.6, 1.5, 0.27],
];

const PETALS = 26;
const GOLDEN = 2.39996;
const smooth = (v: number) => {
  const k = Math.min(1, Math.max(0, v));
  return k * k * (3 - 2 * k);
};
/** Angle difference wrapped to -PI..PI. */
const wrap = (a: number) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));

/**
 * A rose drawn as a wall of glowing letters. Petals overlap from the heart
 * outwards; each has a lit, curled lip and falls into shadow under the petal
 * in front. It opens from a bud, then breathes while light moves across it.
 *
 * `bloom`: "auto" opens on sight, false holds it as a bud, true opens it.
 */
export function AsciiRose({
  bloom = "auto",
  cell = 13,
  size = 0.62,
  centerX = 0.5,
  centerY = 0.5,
  leaves = false,
  falling = 0,
  tone = "night",
  className = "",
}: {
  bloom?: boolean | "auto";
  /** Character height in pixels. */
  cell?: number;
  /** Radius relative to the shorter side of the canvas. */
  size?: number;
  centerX?: number;
  centerY?: number;
  /** Green leaves that unfurl behind the flower. */
  leaves?: boolean;
  /** How many loose petals tumble across the canvas. */
  falling?: number;
  tone?: "paper" | "night";
  className?: string;
}) {
  const scene = useMemo<Scene>(() => {
    const ink = Array.from({ length: STEPS }, (_, i) => ramp(i / (STEPS - 1), 1, STOPS));
    // On paper the flower needs more body behind its letters than on black.
    const body = tone === "paper" ? 0.62 : 0.3;
    const glow = Array.from({ length: STEPS }, (_, i) => ramp(i / (STEPS - 1), body, STOPS));
    const leafInk = Array.from({ length: STEPS }, (_, i) => ramp(i / (STEPS - 1), 1, LEAF_STOPS));
    const leafGlow = Array.from({ length: STEPS }, (_, i) => ramp(i / (STEPS - 1), body, LEAF_STOPS));
    let from: number | null = null;
    const reach = new Float32Array(PETALS);
    const turn = new Float32Array(PETALS);

    return (g, t, pointer) => {
      from ??= t;
      const age = g.still ? 60 : t - from;
      const open = bloom === false ? 0.12 : 0.12 + 0.88 * smooth(age / 4.2);
      const cx = g.cols * centerX;
      const cy = g.rows * centerY;
      // Beside text, never wider than its own side of the canvas
      const room = centerX === 0.5 ? Infinity : g.cols * CELL_ASPECT * (1 - centerX) * 0.7;
      const R = Math.min(Math.min(g.cols * CELL_ASPECT, g.rows) * size, room);

      for (let i = 0; i < PETALS; i++) {
        const order = i / (PETALS - 1);
        // Inner petals open first; the outer ones unfurl last and furthest.
        const unfurl = smooth((open * 1.7 - order * 0.7) / 1);
        const breathe = 1 + 0.018 * Math.sin(t * 1.3 - i * 0.35);
        reach[i] = R * (0.09 + 0.91 * order ** 0.82) * (0.16 + 0.84 * unfurl) * breathe;
        turn[i] = i * GOLDEN + (1 - unfurl) * 1.5 + 0.03 * Math.sin(t * 0.8 + i);
      }

      if (leaves) {
        const unfold = smooth((age - 1.6) / 3);
        for (let l = LEAVES.length - 1; l >= 0 && unfold > 0.02; l--) {
          const [direction, length, width] = LEAVES[l];
          const a = direction + (1 - unfold) * 0.5 + Math.sin(t * 0.7 + l * 1.7) * 0.035;
          const [ca, sa] = [Math.cos(a), Math.sin(a)];
          // Rooted under the petals, however far the flower has opened
          const from = reach[PETALS - 1] * 0.5;
          const long = Math.max(1, (reach[PETALS - 1] + R * (length - 1) * unfold) - from);
          const span = from + long;
          for (let y = Math.max(0, Math.floor(cy - span)); y < Math.min(g.rows, cy + span); y++) {
            for (let x = Math.max(0, Math.floor(cx - span / CELL_ASPECT)); x < Math.min(g.cols, cx + span / CELL_ASPECT); x++) {
              const dx = (x - cx) * CELL_ASPECT;
              const dy = y - cy;
              const s = (dx * ca + dy * sa - from) / long;
              if (s <= 0 || s >= 1) continue;
              const across = (dy * ca - dx * sa) / R - 0.05 * Math.sin(s * Math.PI);
              const half = width * unfold * 2.35 * s ** 0.62 * (1 - s) ** 1.05 * (1 + 0.05 * Math.sin(s * 46));
              const e = Math.abs(across) / half;
              if (e >= 1) continue;
              const rib = Math.exp(-((e / 0.07) ** 2)) * 0.35;
              const veins = 0.12 * Math.max(0, Math.sin(s * 34 - e * 5));
              const shade = Math.min(1, Math.max(0.04, 0.24 + (across > 0 ? 0.1 : 0.3) * (1 - e * 0.5) + rib + veins + 0.22 * s));
              const level = Math.floor(shade * (STEPS - 1));
              g.back(x, y, leafGlow[level]);
              g.put(x, y, RAMP[Math.floor(shade * (RAMP.length - 1))], leafInk[level]);
            }
          }
        }
      }

      // Light circles slowly, and leans towards the pointer.
      let lx = Math.cos(t * 0.45);
      let ly = Math.sin(t * 0.45);
      if (pointer) {
        const px = (pointer.x - cx) * CELL_ASPECT;
        const py = pointer.y - cy;
        const d = Math.hypot(px, py) || 1;
        lx = px / d;
        ly = py / d;
      }

      const max = reach[PETALS - 1] * 1.25;
      for (let y = Math.max(0, Math.floor(cy - max)); y < Math.min(g.rows, cy + max); y++) {
        for (let x = Math.max(0, Math.floor(cx - max / CELL_ASPECT)); x < Math.min(g.cols, cx + max / CELL_ASPECT); x++) {
          const dx = (x - cx) * CELL_ASPECT;
          const dy = (y - cy) * 1.1;
          const r = Math.hypot(dx, dy);
          if (r > max) continue;
          const a = Math.atan2(dy, dx);

          let shade = -1;
          let shadow = 1;
          for (let i = 0; i < PETALS; i++) {
            const off = wrap(a - turn[i]);
            const width = 1.25 - 0.35 * (i / PETALS);
            const side = Math.abs(off) / width;
            if (side >= 1) continue;
            // Rounded petal with a slightly pointed, wavy lip.
            const edge = reach[i] * (Math.sqrt(1 - side ** 3) * (1 - 0.1 * side) + 0.035 * Math.sin(off * 7 + i));
            if (r > edge) {
              // Just outside a nearer petal: its shadow falls here.
              shadow = Math.min(shadow, 0.16 + (r - edge) / (R * 0.17));
              continue;
            }
            const u = r / edge;
            const lip = Math.exp(-(((u - 0.93) / 0.07) ** 2));
            const facing = 0.5 + 0.5 * (Math.cos(a) * lx + Math.sin(a) * ly);
            const vein = 0.05 * Math.sin(off * 26 + u * 5);
            shade = (0.1 + 0.42 * u ** 1.6 + vein) * (0.55 + 0.75 * facing) * Math.min(1, shadow) + lip * (0.2 + 0.42 * facing) * Math.min(1, shadow + 0.15);
            break;
          }
          if (shade < 0) continue;
          shade = Math.min(1, Math.max(0.02, shade));
          const level = Math.floor(shade * (STEPS - 1));
          const flicker = (x * 31 + y * 17 + Math.floor(t * 2.5 + ((x * 7 + y * 13) % 10) / 10)) % 3;
          g.back(x, y, glow[level]);
          g.put(x, y, RAMP[Math.min(RAMP.length - 1, Math.floor(shade * (RAMP.length - 2)) + (flicker === 0 ? 1 : 0))], ink[level]);
        }
      }

      // Loose petals, turning over as they fall
      const loose = smooth((age - 3) / 3);
      for (let i = 0; i < falling * loose; i++) {
        const k = (t / (9 + hash(i, 1) * 8) + hash(i, 2)) % 1;
        // They stay around the flower, clear of the words beside it.
        const px = cx + ((hash(i, 3) * 3.6 - 1.5 - k * 0.7) * R) / CELL_ASPECT + (Math.sin(k * 9 + i) * g.rows * 0.05) / CELL_ASPECT;
        const py = (k * 1.16 - 0.08) * g.rows;
        const big = (0.55 + hash(i, 4) * 0.6) * Math.max(3.4, R * 0.17);
        const flip = 0.4 + 0.6 * Math.abs(Math.cos(t * (0.8 + hash(i, 5)) + i));
        const lean = Math.sin(t * 0.7 + i * 2) * 0.9;
        const [cl, sl] = [Math.cos(lean), Math.sin(lean)];
        for (let oy = -Math.ceil(big); oy <= Math.ceil(big); oy++) {
          for (let ox = -Math.ceil(big / CELL_ASPECT); ox <= Math.ceil(big / CELL_ASPECT); ox++) {
            const u = (ox * CELL_ASPECT * cl + oy * sl) / big;
            const v = (oy * cl - ox * CELL_ASPECT * sl) / (big * flip);
            // Narrow where it was attached, round at the lip with a small dip
            const wide = 0.86 * Math.sqrt(Math.max(0, 1 - u * u)) * (0.62 + 0.38 * u);
            if (u < -1 || u > 1 - 0.16 * (1 - Math.abs(v)) || Math.abs(v) > wide) continue;
            const shade = Math.min(1, Math.max(0.1, 0.36 + u * 0.3 - v * 0.2 + (1 - flip) * 0.25));
            const level = Math.floor(shade * (STEPS - 1));
            g.back(px + ox, py + oy, glow[level]);
            g.put(px + ox, py + oy, RAMP[Math.floor(shade * (RAMP.length - 1))], ink[level]);
          }
        }
      }
    };
  }, [bloom, size, centerX, centerY, leaves, falling, tone]);

  return <AsciiCanvas scene={scene} cell={cell} fps={14} stillAt={0} className={`h-full w-full ${className}`} />;
}
