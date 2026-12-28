import { clamp, hash, smooth, star, TAU, type Palette, type Shader } from "@/components/ascii/scenes/shared";

/* ───────────── Diamond ───────────── */

export const diamondPalettes: Palette[] = [
  [[8, 26, 44], [22, 84, 122], [78, 170, 204], [178, 232, 244], [255, 255, 255]],
  [[60, 16, 50], [190, 70, 130], [255, 170, 210], [255, 255, 255]],
];

type Plane = [nx: number, ny: number, nz: number, d: number];
const FACETS: Plane[] = [[0, 1, 0, 0.36]];
const facet = (angle: number, up: number, d: number) => {
  const flat = Math.sqrt(1 - up * up);
  FACETS.push([Math.cos(angle) * flat, up, Math.sin(angle) * flat, d]);
};
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * TAU;
  facet(a, 0.66, 0.72); // crown
  facet(a + TAU / 16, 0.42, 0.835); // upper girdle
  facet(a, -0.66, 0.6); // pavilion
  facet(a + TAU / 16, -0.6, 0.665); // lower girdle
}

/** A brilliant-cut stone turning slowly, throwing light from its facets. */
export const diamond: Shader = (u, v, t, { age }) => {
  const grow = 0.35 + 0.65 * smooth(age / 1.6);
  const x = u / grow / 1.06;
  const y0 = (v - 0.14) / grow / 1.06;
  const tilt = 0.3 + Math.sin(t * 0.5) * 0.05;
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
  const spin = t * 0.45;
  const [cs, ss] = [Math.cos(spin), Math.sin(spin)];
  // Ray straight into the page, turned into the stone's own space.
  const toStone = (px: number, py: number, pz: number): [number, number, number] => {
    const y = py * ct + pz * st;
    const z = pz * ct - py * st;
    return [px * cs + z * ss, y, z * cs - px * ss];
  };
  const o = toStone(x, y0, 3);
  const d = toStone(0, 0, -1);
  let near = -Infinity;
  let far = Infinity;
  let front = 0;
  let rear = 0;
  for (let i = 0; i < FACETS.length; i++) {
    const [nx, ny, nz, dist] = FACETS[i];
    const slope = nx * d[0] + ny * d[1] + nz * d[2];
    const gap = dist - (nx * o[0] + ny * o[1] + nz * o[2]);
    if (Math.abs(slope) < 1e-6) {
      if (gap < 0) near = Infinity;
      continue;
    }
    const hit = gap / slope;
    if (slope < 0) {
      if (hit > near) [near, front] = [hit, i];
    } else if (hit < far) [far, rear] = [hit, i];
  }
  if (near < far) {
    // Facets keep their own glint as they turn past fixed lights.
    const lit = (i: number, sharp: number) => {
      const [nx, ny, nz] = FACETS[i];
      const wx = nx * cs - nz * ss;
      const wz0 = nx * ss + nz * cs;
      const wy = ny * ct - wz0 * st;
      const wz = ny * st + wz0 * ct;
      return clamp(wx * -0.45 + wy * 0.62 + wz * 0.64) ** sharp + 0.6 * clamp(wx * 0.8 + wy * 0.1 + wz * 0.55) ** (sharp * 2);
    };
    const inside = 0.5 + 0.5 * Math.sin(hash(rear, 3) * 40 + spin * 5 + (x + y0) * 5);
    const seam = Math.abs(near - far) < 0.05 ? 0.2 : 0;
    const flash = Math.sin(t * 1.9 + front * 2.4) > 0.93 ? 0.4 : 0;
    const light = 0.16 + 0.55 * lit(front, 2) + 0.42 * inside * lit(rear, 1) + 0.3 * inside + seam + flash;
    return [light, (front + rear) % 5 === 0 ? 1 : 0];
  }
  // Four-pointed sparkles around it
  for (let i = 0; i < 5; i++) {
    const phase = t * 0.55 + i * 0.37;
    const beat = Math.sin((phase % 1) * Math.PI) ** 2;
    const step = Math.floor(phase);
    const sx = (hash(step, i) - 0.5) * 2.7;
    const sy = (hash(i, step + 9) - 0.5) * 1.8;
    const ax = Math.abs(u - sx);
    const ay = Math.abs(v - sy);
    if (Math.sqrt(ax) + Math.sqrt(ay) < 0.46 * beat) return [0.55 + 0.45 * beat, i % 2];
  }
  return star(u, v, t, 0, 0.01);
};

/* ───────────── Butterfly (ink on paper) ───────────── */

export const butterflyPalettes: Palette[] = [
  [[96, 18, 40], [178, 40, 62], [226, 92, 60], [240, 150, 52], [250, 200, 110]],
  [[34, 10, 18], [74, 24, 38], [120, 48, 62]],
  [[250, 226, 190], [255, 240, 214], [255, 250, 240]],
];

/** Wing outline: how far the wing reaches at angle `a` (0 = sideways, up positive). */
function wing(a: number): { reach: number; hind: boolean } {
  const hind = a < -0.12;
  if (hind) {
    const k = (a + 0.78) / 0.86;
    return { reach: Math.abs(k) < 1 ? 0.86 * Math.sqrt(1 - k * k) * (1 + 0.05 * Math.sin(a * 22)) : 0, hind };
  }
  const k = (a - 0.6) / 0.74;
  return { reach: Math.abs(k) < 1 ? 1.24 * (1 - Math.abs(k) ** 2.6) ** 0.62 : 0, hind };
}

/** A monarch-like butterfly beating its wings as it hovers. */
export const butterfly: Shader = (u, v, t) => {
  const beat = t * 4.2;
  // Quick strokes, then a glide.
  const glide = smooth(Math.sin(t * 0.8) * 2.2);
  const spread = 0.42 + 0.58 * Math.abs(Math.cos(beat * 0.5)) * (1 - glide) + 0.56 * glide;
  const x = u - Math.sin(t * 0.7) * 0.16;
  const y = v - Math.sin(t * 1.3) * 0.07 - Math.cos(beat) * 0.03 * (1 - glide);
  const ax = Math.abs(x);

  if (ax < 0.045 * (1 - ((y + 0.06) / 0.44) ** 2) + 0.012 && Math.abs(y + 0.06) < 0.42) return [0.35 + 0.5 * Math.cos(y * 40) ** 2, 1];
  if (y > 0.32 && y < 0.78 && Math.abs(ax - 0.62 * (y - 0.32) ** 1.5 - 0.02) < 0.022) return [0.4, 1];

  const wx = ax / spread;
  const r = Math.hypot(wx, y);
  const a = Math.atan2(y, wx);
  const { reach, hind } = wing(a);
  if (!reach || r > reach) return null;
  const e = r / reach;
  const nearEdge = 1 - e;
  const veins = Math.abs(Math.sin(a * (hind ? 11 : 9.5) + 0.4)) ** 0.5;
  if (nearEdge < 0.17) {
    // Dark border with pale dots
    const dot = Math.cos(a * 38) > 0.35 && nearEdge > 0.05 && nearEdge < 0.12;
    return dot ? [0.8, 2] : [0.3 + nearEdge, 1];
  }
  if (veins < 0.3 && r > 0.16) return [0.5, 1];
  const shine = 0.12 * Math.sin(r * 9 - t * 2);
  return [0.22 + 0.62 * e * (hind ? 0.92 : 1) * (0.7 + 0.3 * spread) + shine, 0];
};
