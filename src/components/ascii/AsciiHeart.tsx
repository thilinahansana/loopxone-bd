"use client";

import { AsciiCanvas, CELL_ASPECT, type Scene } from "@/components/ascii/AsciiCanvas";

const COLS = 56;
const ROWS = 28;
const SHADE = ".,:;=+*o%#@";
const COLORS = ["#5d2433", "#8a3a4b", "#b86f78", "#d8949b", "#e3c99a", "#fff3dc"];

/** A solid heart, turning in 3D and beating, shaded with characters. */
const scene: Scene = (g, t) => {
  const depth = new Float32Array(g.cols * g.rows).fill(-Infinity);
  const spin = t * 0.9;
  const cos = Math.cos(spin);
  const sin = Math.sin(spin);
  // Two quick beats, then a rest.
  const b = t % 1.25;
  const beat = 1 + 0.07 * Math.exp(-(((b - 0.1) / 0.07) ** 2)) + 0.045 * Math.exp(-(((b - 0.34) / 0.08) ** 2));
  const scale = (g.rows / 36) * beat;

  for (let u = 0; u < 260; u++) {
    const a = (u / 260) * Math.PI * 2;
    const ox = 16 * Math.sin(a) ** 3;
    const oy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    for (let k = 0; k <= 30; k++) {
      const s = Math.sin((k / 30) * (Math.PI / 2));
      const bulge = Math.cos((k / 30) * (Math.PI / 2));
      for (const side of [1, -1]) {
        const x = ox * s;
        const y = oy * s;
        const z = side * bulge * 7.5;
        const rx = x * cos + z * sin;
        const rz = -x * sin + z * cos;
        const px = Math.round(g.cols / 2 + (rx * scale) / CELL_ASPECT);
        const py = Math.round(g.rows / 2 - y * scale - 0.5);
        if (px < 0 || py < 0 || px >= g.cols || py >= g.rows) continue;
        const at = py * g.cols + px;
        if (rz <= depth[at]) continue;
        depth[at] = rz;
        // Surface normal: outwards at the rim, towards the viewer at the middle.
        const len = Math.hypot(x / 16, y / 16, side * bulge) || 1;
        const nx = ((x / 16) * cos + side * bulge * sin) / len;
        const nz = (-(x / 16) * sin + side * bulge * cos) / len;
        const ny = y / 16 / len;
        const light = Math.max(0, nx * -0.42 + ny * 0.5 + nz * 0.76);
        g.put(px, py, SHADE[Math.min(SHADE.length - 1, Math.floor(light * SHADE.length))], COLORS[Math.min(COLORS.length - 1, Math.floor(light * COLORS.length))]);
      }
    }
  }
};

export function AsciiHeart({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <AsciiCanvas scene={scene} cols={COLS} rows={ROWS} fps={20} stillAt={0.6} />
    </div>
  );
}
