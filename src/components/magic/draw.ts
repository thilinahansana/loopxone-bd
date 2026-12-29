/** Small drawing vocabulary shared by every enchanted scene. */

export const TAU = Math.PI * 2;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (v: number) => {
  const k = clamp(v);
  return k * k * (3 - 2 * k);
};
/** Repeatable pseudo-random value (0-1) for a pair of numbers. */
export const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const AMBER = "#ffc46b";
export const PALE = "#fff0cf";
export const VIOLET = "#b48bea";
export const MOON = "#a9dcd6";

type Ctx = CanvasRenderingContext2D;

const sprites = new Map<string, HTMLCanvasElement>();

/** A soft ball of light. Drawn once per colour, then stamped, so hundreds stay cheap. */
export function glow(ctx: Ctx, x: number, y: number, radius: number, color: string, alpha = 1) {
  if (alpha <= 0.004 || radius <= 0) return;
  let sprite = sprites.get(color);
  if (!sprite) {
    sprite = document.createElement("canvas");
    sprite.width = sprite.height = 128;
    const pen = sprite.getContext("2d")!;
    const g = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, color);
    g.addColorStop(0.18, `${color}a6`);
    g.addColorStop(0.5, `${color}2e`);
    g.addColorStop(1, `${color}00`);
    pen.fillStyle = g;
    pen.fillRect(0, 0, 128, 128);
    sprites.set(color, sprite);
  }
  const before = ctx.globalAlpha;
  ctx.globalAlpha = before * Math.min(1, alpha);
  ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = before;
}

/** A four-pointed glint. */
export function glint(ctx: Ctx, x: number, y: number, size: number, turn = 0) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = turn + (i / 8) * TAU;
    const r = i % 2 ? size * 0.2 : size;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
}

/** An invented letter: one stem and a few branches, different for every seed. */
export function rune(ctx: Ctx, x: number, y: number, size: number, turn: number, seed: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(0, size);
  for (let i = 0; i < 3; i++) {
    const from = -size + hash(seed, i) * size * 1.5;
    const side = hash(seed, i + 9) > 0.5 ? 1 : -1;
    ctx.moveTo(0, from);
    ctx.lineTo(side * size * 0.65, from + (hash(seed, i + 5) - 0.35) * size);
  }
  if (hash(seed, 20) > 0.6) ctx.arc(0, 0, size * 0.38, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

/** A paper lantern with a flame inside. */
export function lantern(ctx: Ctx, x: number, y: number, size: number, flicker = 1) {
  glow(ctx, x, y, size * 4.2, AMBER, 0.42 * flicker);
  const g = ctx.createLinearGradient(x, y - size, x, y + size);
  g.addColorStop(0, "#c9702f");
  g.addColorStop(0.6, "#ffbd62");
  g.addColorStop(1, "#fff0c4");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.42, y - size);
  ctx.quadraticCurveTo(x - size * 1.05, y - size * 0.1, x - size * 0.5, y + size * 0.9);
  ctx.lineTo(x + size * 0.5, y + size * 0.9);
  ctx.quadraticCurveTo(x + size * 1.05, y - size * 0.1, x + size * 0.42, y - size);
  ctx.fill();
  ctx.fillStyle = "#4b2b1c";
  ctx.fillRect(x - size * 0.45, y - size * 1.12, size * 0.9, size * 0.17);
  ctx.fillRect(x - size * 0.52, y + size * 0.85, size * 1.04, size * 0.14);
}

/** A long-tailed moon moth. `flap` runs 0 (closed) to 1 (open). */
export function moth(ctx: Ctx, x: number, y: number, size: number, turn: number, flap: number, detail = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * (0.22 + 0.78 * flap) * size, size);
    const upper = ctx.createLinearGradient(0, -0.7, 1, 0.2);
    upper.addColorStop(0, "#eafff2");
    upper.addColorStop(0.6, "#9fdcc6");
    upper.addColorStop(1, "#5f8fc0");
    ctx.fillStyle = upper;
    ctx.beginPath();
    ctx.moveTo(0.03, -0.12);
    ctx.bezierCurveTo(0.3, -0.75, 0.85, -0.86, 1.1, -0.72);
    ctx.bezierCurveTo(0.98, -0.42, 0.95, -0.02, 0.62, 0.1);
    ctx.bezierCurveTo(0.35, 0.16, 0.12, 0.08, 0.03, 0.02);
    ctx.fill();
    ctx.fillStyle = detail ? "#86c7bd" : "#8fd0bd";
    ctx.beginPath();
    ctx.moveTo(0.03, 0);
    ctx.bezierCurveTo(0.4, 0.05, 0.72, 0.18, 0.6, 0.48);
    ctx.bezierCurveTo(0.5, 0.72, 0.5, 0.95, 0.66, 1.25);
    ctx.bezierCurveTo(0.4, 1.12, 0.3, 0.8, 0.26, 0.58);
    ctx.bezierCurveTo(0.12, 0.4, 0.05, 0.2, 0.03, 0);
    ctx.fill();
    if (detail) {
      ctx.strokeStyle = "rgba(74,37,96,0.75)";
      ctx.lineWidth = 0.035;
      ctx.beginPath();
      ctx.moveTo(0.05, -0.16);
      ctx.bezierCurveTo(0.32, -0.73, 0.85, -0.83, 1.08, -0.71);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 0.012;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(0.06, -0.06);
        ctx.quadraticCurveTo(0.45, -0.32 + i * 0.05, 0.98 - i * 0.07, -0.62 + i * 0.16);
        ctx.stroke();
      }
      for (const [ex, ey, r] of [[0.62, -0.38, 0.1], [0.4, 0.34, 0.075]]) {
        ctx.fillStyle = "#4a2560";
        ctx.beginPath();
        ctx.arc(ex, ey, r, 0, TAU);
        ctx.fill();
        ctx.fillStyle = AMBER;
        ctx.beginPath();
        ctx.arc(ex, ey, r * 0.55, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.fillStyle = "#f7f0df";
  ctx.beginPath();
  ctx.ellipse(0, 0.04 * size, size * 0.065, size * 0.27, 0, 0, TAU);
  ctx.fill();
  if (detail) {
    ctx.strokeStyle = "#f3cf94";
    ctx.lineWidth = size * 0.018;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.2);
      ctx.quadraticCurveTo(side * size * 0.08, -size * 0.42, side * size * 0.24, -size * 0.46);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** The full moon with a few soft seas. */
export function moon(ctx: Ctx, x: number, y: number, r: number) {
  glow(ctx, x, y, r * 4.4, MOON, 0.42);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, "#fffdf2");
  g.addColorStop(0.7, "#e6ecdb");
  g.addColorStop(1, "#b5ccc6");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "rgba(112,146,150,0.2)";
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(x + (hash(i, 1) - 0.5) * r * 1.6, y + (hash(i, 2) - 0.5) * r * 1.6, r * (0.1 + hash(i, 3) * 0.26), r * (0.08 + hash(i, 4) * 0.18), hash(i, 5) * 3, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
