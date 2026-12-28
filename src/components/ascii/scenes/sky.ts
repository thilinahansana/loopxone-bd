import { clamp, hash, noise, smooth, star, type Palette, type Shader } from "@/components/ascii/scenes/shared";

/* ───────────── Spiral galaxy ───────────── */

export const galaxyPalettes: Palette[] = [
  [[20, 8, 34], [70, 30, 110], [150, 70, 170], [226, 130, 190], [255, 214, 232]],
  [[60, 24, 20], [190, 100, 60], [255, 196, 120], [255, 244, 220]],
];

/** Two bright arms winding around a golden core, seen at an angle. */
export const galaxy: Shader = (u, v, t, { age }) => {
  const x = u * 0.94 + v * 0.34;
  const y = (v * 0.94 - u * 0.34) / 0.5;
  const r = Math.hypot(x, y);
  const born = smooth(age / 3);
  const reach = 1.75 * (0.25 + 0.75 * born);
  if (r < reach) {
    const a = Math.atan2(y, x);
    const wind = a * 2 + Math.log(r + 0.06) * 5.2 * born + t * 0.55;
    const arm = (0.5 + 0.5 * Math.cos(wind)) ** 2.4;
    const cloud = 0.45 + 0.75 * noise(x * 5 + Math.cos(t * 0.05) * 2, y * 5);
    const fade = (1 - r / reach) ** 0.7;
    const core = Math.exp(-r * r * 13);
    const spark = hash(Math.floor(x * 34), Math.floor(y * 26)) > 0.965 ? 0.4 * Math.abs(Math.sin(t * 1.7 + x * 60)) : 0;
    const light = arm * cloud * fade * 0.95 + core + 0.1 * fade * cloud + spark * fade;
    if (light > 0.09) return [light, r < 0.42 + arm * 0.06 ? 1 : 0];
  }
  return star(u, v, t, 0);
};

/* ───────────── Ringed planet ───────────── */

export const planetPalettes: Palette[] = [
  [[28, 8, 18], [110, 28, 44], [204, 82, 70], [250, 160, 116], [255, 232, 206]],
  [[48, 34, 22], [140, 104, 62], [214, 176, 118], [255, 240, 208]],
  [[24, 24, 40], [96, 100, 140], [186, 192, 224], [250, 250, 255]],
];

const BALL = 0.6;

/** A banded planet with rings passing in front and behind, and a small moon. */
export const planet: Shader = (u, v, t, { age }) => {
  const born = smooth(age / 2.4);
  const moon = t * 0.5;
  const mx = Math.cos(moon) * 1.42;
  const my = Math.sin(moon) * 0.34 + 0.12;
  const md = Math.hypot(u - mx, v - my) / 0.13;
  const moonLit = (): [number, number] => {
    const z = Math.sqrt(1 - md * md);
    return [0.12 + 0.95 * clamp(-(u - mx) * 3.4 + (v - my) * 3.4 + z * 0.55), 2];
  };
  if (md < 1 && Math.sin(moon) < 0) return moonLit();

  // Ring plane, tilted
  const rx = u * 0.955 + v * 0.296;
  const ry = (v * 0.955 - u * 0.296) / 0.26;
  const rr = Math.hypot(rx, ry) / (0.4 + 0.6 * born);
  const inRing = rr > 0.82 && rr < 1.48 && !(rr > 1.14 && rr < 1.2);
  const ringLight = () => {
    const groove = 0.62 + 0.3 * Math.sin(rr * 58) + 0.12 * Math.sin(Math.atan2(ry, rx) * 30 - t * 2);
    // The planet's shadow falls across the far side.
    const shadow = ry > 0 && rx > 0.05 && rx < 0.62 ? 0.25 : 1;
    return groove * shadow * (0.72 + 0.3 * Math.cos(Math.atan2(ry, rx) + 2.4));
  };
  if (inRing && ry < 0) return [ringLight(), 1];

  const d = Math.hypot(u, v) / (BALL * born + 0.02);
  if (d < 1) {
    const x = u / BALL;
    const y = v / BALL;
    const z = Math.sqrt(1 - d * d);
    const lat = y * 0.955 - x * 0.296;
    const lon = Math.atan2(x * 0.955 + y * 0.296, z) + t * 0.35;
    const swirl = noise(lon * 3 + 40, lat * 7);
    const bands = 0.72 + 0.3 * Math.sin(lat * 13 + swirl * 3.4);
    const storm = Math.exp(-((((lon % 6.283) - 3) / 0.32) ** 2) - ((lat + 0.28) / 0.13) ** 2) * 0.55;
    const sun = clamp(x * -0.52 + y * 0.42 + z * 0.74);
    const rim = (1 - z) ** 3 * 0.22;
    return [0.05 + (bands + storm) * sun * 0.95 + rim, 0];
  }
  if (inRing) return [ringLight(), 1];
  if (md < 1) return moonLit();
  return star(u, v, t, 2);
};

/* ───────────── Moon over the sea ───────────── */

export const seaPalettes: Palette[] = [
  [[10, 14, 34], [30, 48, 92], [84, 120, 176], [176, 206, 236], [250, 252, 255]],
  [[60, 56, 66], [150, 146, 158], [226, 222, 220], [255, 253, 244]],
];

const HORIZON = -0.22;

/** The moon rises and lays a path of light over moving water. */
export const sea: Shader = (u, v, t, { age, wide }) => {
  const rise = smooth(age / 4);
  const my = -0.2 + 0.52 * rise;
  // Fade out towards the sides so the view has no hard frame.
  const side = 1 - smooth((Math.abs(u) - wide * 0.62) / (wide * 0.38));
  if (v > HORIZON) {
    const d = Math.hypot(u, v - my) / 0.46;
    if (d < 1) {
      const z = Math.sqrt(1 - d * d);
      const maria = noise(u * 5 + 7, (v - my) * 5 + 3) * 0.6 + noise(u * 13, (v - my) * 13) * 0.25;
      return [0.42 + 0.62 * z - 0.45 * smooth((maria - 0.36) * 3.2), 1];
    }
    const halo = 0.5 * Math.exp(-(d - 1) * 2.3);
    const cloud = 0.3 * smooth((noise(u * 1.6 - t * 0.07, v * 6 + 9) - 0.52) * 4) * (0.35 + halo);
    const light = (halo + cloud) * side * smooth((1 - v) / 0.34);
    if (light > 0.1) return [light, 0];
    return star(u, v, t, 0, 0.03, side);
  }
  const depth = (HORIZON - v) / (1 + HORIZON);
  const far = 1 / (depth + 0.09);
  const swell = Math.sin(far * 5.5 + t * 1.5 + Math.sin(u * 2.2 + t * 0.4) * 1.4) * 0.5 + Math.sin(u * 9 * (0.4 + depth) + far * 9 - t * 2.1) * 0.5;
  const path = Math.exp(-((u + 0.05 * swell) ** 2) / (0.03 + depth * 0.2)) * rise;
  const crest = clamp(swell * 0.5 + 0.5) ** 2;
  const light = (path * (0.18 + crest * 1.05) + 0.12 + crest * 0.2 * (1 - depth * 0.35)) * side;
  return light > 0.05 ? [light, path * crest > 0.5 ? 1 : 0] : null;
};
