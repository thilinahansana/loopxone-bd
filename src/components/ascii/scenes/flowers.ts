import type { Scene } from "@/components/ascii/AsciiCanvas";
import { clamp, noise, smooth, star, TAU, type Palette, type Shader } from "@/components/ascii/scenes/shared";

/* ───────────── Sunflower ───────────── */

export const sunflowerPalettes: Palette[] = [
  [[60, 22, 4], [170, 82, 8], [240, 156, 20], [255, 208, 60], [255, 246, 190]],
  [[18, 8, 4], [66, 32, 14], [136, 76, 30], [220, 150, 70]],
];

const HEAD = 0.34;

/** A sunflower whose petals fold out in the wind around spiralling seeds. */
export const sunflower: Shader = (u, v, t, { age }) => {
  const r = Math.hypot(u, v);
  const a = Math.atan2(v, u) + Math.sin(t * 0.5) * 0.06;
  if (r < HEAD) {
    // Two families of spirals crossing, like real seeds.
    const s = Math.sqrt(r / HEAD);
    const seeds = Math.cos(21 * a + s * 46 - t * 0.25) * Math.cos(13 * a - s * 38 - t * 0.15);
    const dome = 0.56 + 0.4 * (r / HEAD) ** 2 + 0.16 * (u * -0.7 + v * 0.7) / HEAD;
    return [dome * (0.62 + 0.55 * seeds), 1];
  }
  let shadow = 1;
  for (let layer = 0; layer < 2; layer++) {
    const count = 13;
    const open = smooth((age - 0.4 - layer * 0.5) / 2.2);
    const wind = Math.sin(t * 1.4 + a * 3 + layer) * 0.025;
    const tip = HEAD + (0.62 - layer * 0.03) * (0.12 + 0.88 * open) + wind;
    const slot = TAU / count;
    const turned = a + layer * (slot / 2) + wind;
    const off = turned - Math.round(turned / slot) * slot;
    const along = (r - HEAD * 0.86) / (tip - HEAD * 0.86);
    if (along >= 1) continue;
    const half = 0.155 * Math.sin(Math.PI * clamp(along) ** 0.6) ** 0.8;
    const across = Math.abs(off * r) / half;
    if (across >= 1) {
      shadow = Math.min(shadow, 0.22 + (across - 1) * 0.75);
      continue;
    }
    // A crease down the middle, and a dark edge so neighbouring petals separate.
    const ridge = -0.2 * Math.exp(-((across / 0.12) ** 2)) + 0.2 * (1 - across) - 0.34 * smooth((across - 0.7) / 0.3);
    const sun = 0.82 + 0.2 * Math.cos(a - 2.2);
    return [(0.36 + 0.56 * along ** 0.8 + ridge) * sun * shadow * (1 - layer * 0.3), 0];
  }
  return null;
};

/* ───────────── Lotus ───────────── */

export const lotusPalettes: Palette[] = [
  [[46, 8, 38], [140, 34, 92], [226, 98, 146], [255, 180, 200], [255, 246, 240]],
  [[70, 44, 6], [196, 134, 26], [255, 214, 92], [255, 250, 214]],
  [[8, 24, 34], [20, 62, 76], [54, 118, 128], [140, 200, 200]],
];

const WATER = -0.5;
/** Angle from upright, length, width: nearest petals first. */
const LOTUS: [number, number, number][] = [
  [0, 0.7, 0.17], [-0.62, 0.8, 0.18], [0.62, 0.8, 0.18], [-1.16, 0.95, 0.17], [1.16, 0.95, 0.17],
  [-0.32, 1.0, 0.18], [0.32, 1.0, 0.18], [-0.9, 1.12, 0.18], [0.9, 1.12, 0.18], [-1.42, 1.1, 0.13], [1.42, 1.1, 0.13],
  [0, 1.3, 0.18], [-0.6, 1.3, 0.18], [0.6, 1.3, 0.18],
];

function lotusAt(u: number, v: number, t: number, age: number): [number, number] | null {
  let shadow = 1;
  for (let i = 0; i < LOTUS.length; i++) {
    const [lean, length, width] = LOTUS[i];
    const open = smooth((age - 0.2 - (LOTUS.length - i) * 0.05) / 3.6);
    const angle = lean * (0.12 + 0.88 * open) + Math.sin(t * 0.9 + i) * 0.012;
    const long = length * (0.72 + 0.28 * open);
    const dy = v - WATER;
    const along = (u * Math.sin(angle) + dy * Math.cos(angle)) / long;
    if (along <= 0 || along >= 1) continue;
    const half = width * 2.1 * along ** 0.62 * (1 - along) ** 0.62;
    const across = (u * Math.cos(angle) - dy * Math.sin(angle)) / half;
    const edge = Math.abs(across);
    if (edge >= 1) {
      shadow = Math.min(shadow, 0.12 + (edge - 1) * 0.8);
      continue;
    }
    const vein = 0.05 * Math.cos(across * 16);
    const rim = -0.3 * smooth((edge - 0.74) / 0.26) - 0.12 * Math.exp(-((across / 0.1) ** 2));
    const cup = 0.12 * across * Math.sign(lean || 1);
    const glow = 0.16 * Math.sin(t * 0.8 + along * 4);
    return [(0.3 + 0.18 * (1 - along) + 0.62 * along ** 1.5 + vein + rim + cup + glow * 0.4) * Math.min(1, shadow + 0.1) + 0.06, 0];
  }
  return null;
}

/** A lotus opening on dark water, mirrored in the ripples. */
export const lotus: Shader = (u, v, t, { age, wide }) => {
  if (v >= WATER) {
    const petal = lotusAt(u, v, t, age);
    if (petal) return petal;
    // Pollen drifting up
    const lift = v - t * 0.12;
    return Math.abs(u) < 1.4 ? star(u * 0.9 + Math.sin(v * 3 + t) * 0.04, lift, t, 1, 0.02, smooth(age / 4)) : null;
  }
  const depth = WATER - v;
  const ripple = Math.sin(depth * 34 - t * 2.4 + Math.sin(u * 3) * 1.2);
  const mirror = lotusAt(u + ripple * 0.035 * (1 + depth * 3), WATER + depth * 1.5 + 0.01, t, age);
  if (mirror) return [mirror[0] * (0.62 - depth * 0.45), 0];
  const side = 1 - smooth((Math.abs(u) - wide * 0.55) / (wide * 0.42));
  const ring = 0.5 + 0.5 * Math.sin(Math.hypot(u * 0.6, depth * 3.4) * 17 - t * 2.4);
  const light = (0.1 + ring ** 3 * 0.42 + 0.12 * noise(u * 6, depth * 24 + t)) * side;
  return light > 0.08 ? [light, 2] : null;
};

/* ───────────── Dandelion (ink on paper) ───────────── */

const SEEDS = 150;
const CYCLE = 17;

/** A dandelion clock. The wind takes its seeds a few at a time, then it fills again. */
export function dandelion(aspect: number): Scene {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return (g, t) => {
    const R = Math.min(g.cols * aspect * 0.34, g.rows * 0.36);
    const sway = Math.sin(t * 0.7) * 1.1;
    const cx = g.cols * 0.42 + sway / aspect;
    const cy = R + g.rows * 0.09;
    for (let y = cy; y < g.rows; y++) {
      const k = (y - cy) / (g.rows - cy);
      const x = cx - (sway / aspect) * k * k + Math.sin(k * 2.4) * 3;
      g.put(x, y, "|", "#6b7a4f");
      g.put(x + 1, y, k > 0.94 ? "/" : ":", "#94a377");
    }
    const clock = g.still ? 3 : t % CYCLE;
    for (let i = SEEDS - 1; i >= 0; i--) {
      const z = 1 - (2 * (i + 0.5)) / SEEDS;
      const flat = Math.sqrt(1 - z * z);
      const turn = i * golden + t * 0.06;
      const dx = Math.cos(turn) * flat;
      const dy = Math.sin(turn) * flat;
      // Seeds on the windward side let go first.
      const leaves = 4 + (1 - dx) * 2.4 + ((i * 37) % 50) / 14;
      const gone = clock - leaves;
      const back = clock < 2.2 ? smooth(clock / 2.2) : 1;
      const front = z > 0;
      if (gone <= 0) {
        const len = R * (0.35 + 0.65 * back);
        const ex = cx + (dx * len) / aspect;
        const ey = cy + dy * len;
        const steps = Math.max(2, Math.floor(len * 0.9));
        for (let s = 2; s < steps; s++) {
          const f = s / steps;
          g.put(cx + (ex - cx) * f, cy + (ey - cy) * f, ".", front ? "#b98a8f" : "#dcc3c0");
        }
        tuft(ex, ey, front);
      } else {
        const x = cx + (dx * R) / aspect + (gone * 7 + gone * gone * 1.5) / aspect;
        const y = cy + dy * R - gone * (1.1 + ((i * 13) % 10) / 7) + Math.sin(gone * 2 + i) * 1.1;
        if (x > g.cols + 2 || y < -2) continue;
        g.put(x - 1, y + 1, "/", "#b98a8f");
        tuft(x, y, true);
      }
    }
    for (let oy = -1; oy <= 1; oy++) for (let ox = -2; ox <= 2; ox++) g.put(cx + ox, cy + oy, "@#%"[Math.abs(ox + oy) % 3], "#8f641f");

    function tuft(x: number, y: number, near: boolean) {
      const c = near ? "#6b2737" : "#c99aa0";
      g.put(x, y, "*", c);
      g.put(x - 1, y, near ? "-" : ".", c);
      g.put(x + 1, y, near ? "-" : ".", c);
      if (near) {
        g.put(x, y - 1, "'", c);
      }
    }
  };
}
