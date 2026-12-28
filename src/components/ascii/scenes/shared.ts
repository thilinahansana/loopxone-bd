import type { Scene } from "@/components/ascii/AsciiCanvas";

export type Rgb = [number, number, number];
/** Colour stops from shadow to highlight. */
export type Palette = Rgb[];

/**
 * Lights one cell. `u` runs left to right and `v` upwards from the middle, with
 * the shorter side of the canvas reaching -1..1. Returns brightness (0-1) and
 * which palette to use, or null to leave the cell empty. A glyph is drawn as a
 * bare point of light instead of a filled cell.
 */
export type Shader = (u: number, v: number, t: number, frame: Frame) => [light: number, palette: number, glyph?: string] | null;
export type Frame = { /** Seconds since the scene appeared (large when still). */ age: number; /** Half the width in `u` units. */ wide: number };

export const TAU = Math.PI * 2;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (v: number) => {
  const k = clamp(v);
  return k * k * (3 - 2 * k);
};
/** Repeatable pseudo-random value (0-1) for a pair of numbers. */
export const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Soft two-dimensional noise (0-1). */
export const noise = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = smooth(x - xi);
  const fy = smooth(y - yi);
  const top = hash(xi, yi) * (1 - fx) + hash(xi + 1, yi) * fx;
  const low = hash(xi, yi + 1) * (1 - fx) + hash(xi + 1, yi + 1) * fx;
  return top * (1 - fy) + low * fy;
};
/** Twinkling stars, or null where the sky is empty. */
export const star = (u: number, v: number, t: number, palette: number, amount = 0.018, dim = 1): [number, number, string] | null => {
  const x = Math.floor(u * 22);
  const y = Math.floor(v * 16);
  const h = hash(x, y);
  if (h > amount) return null;
  // One cell of each block only, so stars stay points.
  if (Math.abs(u * 22 - x - 0.5) > 0.2 || Math.abs(v * 16 - y - 0.5) > 0.3) return null;
  const light = (0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + h * 40) + h * 900))) * dim;
  return light > 0.12 ? [light, palette, light > 0.85 ? "*" : light > 0.6 ? "+" : "."] : null;
};

/** Dark to light. Letters fill the cell, so shapes read as solid, lit surfaces. */
const RAMP = ".`:^\\/|[YTVUXWSZCDEFB";
const STEPS = 32;
const PAPER: Rgb = [251, 246, 239];

function table(palette: Palette, tint: (c: number, channel: number) => number): string[] {
  return Array.from({ length: STEPS }, (_, s) => {
    const at = (s / (STEPS - 1)) * (palette.length - 1);
    const i = Math.min(palette.length - 2, Math.floor(at));
    const rgb = [0, 1, 2].map((c) => Math.round(tint(palette[i][c] + (palette[i + 1][c] - palette[i][c]) * (at - i), c)));
    return `rgb(${rgb.join(",")})`;
  });
}

/** Builds a scene that lights every character cell with `shader`. */
export function shaded(shader: Shader, palettes: Palette[], { aspect, tone = "night" }: { aspect: number; tone?: "paper" | "night" }): Scene {
  const ink = palettes.map((p) => table(p, (c) => c));
  const back = palettes.map((p) => table(p, tone === "paper" ? (c, i) => c * 0.5 + PAPER[i] * 0.5 : (c) => c * 0.3));
  let from: number | null = null;
  return (g, t) => {
    from ??= t;
    const half = Math.min(g.cols * aspect, g.rows) / 2;
    const frame = { age: g.still ? 60 : t - from, wide: (g.cols * aspect) / 2 / half };
    for (let y = 0; y < g.rows; y++) {
      const v = -(y + 0.5 - g.rows / 2) / half;
      for (let x = 0; x < g.cols; x++) {
        const lit = shader(((x + 0.5 - g.cols / 2) * aspect) / half, v, t, frame);
        if (!lit) continue;
        const light = clamp(lit[0]);
        const step = Math.floor(light * (STEPS - 1));
        if (lit[2]) {
          g.put(x, y, lit[2], ink[lit[1]][step]);
          continue;
        }
        // Faint edges thin out into scattered characters instead of stopping dead.
        if (light < 0.2 && hash(x, y) * 0.2 > light) continue;
        const wobble = (x * 31 + y * 17 + Math.floor(t * 2.5 + ((x * 7 + y * 13) % 10) / 10)) % 3 === 0 ? 1 : 0;
        g.back(x, y, back[lit[1]][step]);
        g.put(x, y, RAMP[Math.min(RAMP.length - 1, Math.floor(light * (RAMP.length - 2)) + wobble)], ink[lit[1]][step]);
      }
    }
  };
}
