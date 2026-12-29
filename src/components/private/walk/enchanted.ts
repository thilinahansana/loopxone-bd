import { AMBER, glint, glow, hash, PALE, rune, smooth, TAU } from "@/components/magic/draw";
import { heart } from "@/components/private/walk/art";
import type { SpellId } from "@/components/private/walk/spells";

/** The magical things on the path. (x, y) is where they stand; `k` runs 0-1 once a spell has been cast. */
type Ctx = CanvasRenderingContext2D;
const disc = (ctx: Ctx, x: number, y: number, rx: number, ry = rx, turn = 0) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
  ctx.fill();
};

/** The school of Lanternmere, far away behind the hills. */
export function castle(ctx: Ctx, x: number, y: number, color: string, t: number) {
  ctx.fillStyle = color;
  const towers = [[-108, 26, 92], [-70, 34, 138], [-28, 44, 112], [20, 30, 176], [58, 40, 124], [102, 24, 84]];
  ctx.fillRect(x - 121, y - 62, 242, 240);
  for (const [ox, w, h] of towers) {
    ctx.fillRect(x + ox - w / 2, y - h, w, h + 30);
    ctx.beginPath();
    ctx.moveTo(x + ox - w / 2 - 6, y - h + 2);
    ctx.lineTo(x + ox, y - h - w * 1.35);
    ctx.lineTo(x + ox + w / 2 + 6, y - h + 2);
    ctx.fill();
  }
  towers.forEach(([ox, , h], i) => {
    for (let n = 0; n < 3; n++) {
      if (hash(i, n) < 0.25) continue;
      const wy = y - h + 18 + n * 26;
      glow(ctx, x + ox, wy, 13, AMBER, 0.5 + 0.3 * Math.sin(t * 1.3 + i * 2 + n));
      ctx.fillStyle = "#ffdf9a";
      ctx.beginPath();
      ctx.roundRect(x + ox - 2.5, wy - 4.5, 5, 9, [3, 3, 0, 0]);
      ctx.fill();
    }
  });
}

/** Floating candles that wake one after another. */
export function candles(ctx: Ctx, x: number, y: number, t: number, k: number) {
  for (let i = 0; i < 22; i++) {
    const lit = smooth(k * 3 - i * 0.09);
    const cx = x - 130 + i * 44 + hash(i, 2) * 20;
    const cy = y - 150 - hash(i, 5) * 150 + Math.sin(t * 1.2 + i) * 6;
    ctx.fillStyle = lit ? "#fff3da" : "#6d6a86";
    ctx.beginPath();
    ctx.roundRect(cx - 3.5, cy, 7, 24 + hash(i, 7) * 12, 2);
    ctx.fill();
    if (!lit) continue;
    glow(ctx, cx, cy - 7, 34 * lit, AMBER, 0.75 + 0.2 * Math.sin(t * 9 + i * 2));
    ctx.fillStyle = "#fff6cf";
    disc(ctx, cx, cy - 6, 2.6 * lit, 6 * lit);
  }
}

/** What stands in her way until the right spell is cast. */
export function obstacle(ctx: Ctx, kind: SpellId, x: number, y: number, t: number, k: number) {
  const e = smooth(k);
  if (kind === "glow") return candles(ctx, x, y, t, k);
  if (kind === "bloom") {
    ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const bx = x - 34 + i * 9;
      const tall = (74 + hash(i, 1) * 58) * (1 - e * 0.62);
      const lean = (hash(i, 2) - 0.5) * 60 + Math.sin(t * 1.4 + i) * 4;
      ctx.strokeStyle = e > 0.5 ? "#4f9b6b" : "#7a5aa6";
      ctx.lineWidth = 7 - (i % 3);
      ctx.beginPath();
      ctx.moveTo(bx, y + 3);
      ctx.bezierCurveTo(bx + lean, y - tall * 0.4, bx - lean, y - tall * 0.7, bx + lean * 0.7, y - tall);
      ctx.stroke();
      if (e < 0.05) continue;
      const fx = bx + lean * 0.7;
      const r = 13 * e;
      ctx.fillStyle = ["#ff9dbb", "#ffd98f", "#cdb4ff"][i % 3];
      for (let p = 0; p < 6; p++) disc(ctx, fx + Math.cos((p / 6) * TAU + t * 0.3) * r, y - tall + Math.sin((p / 6) * TAU + t * 0.3) * r, r * 0.62);
      ctx.fillStyle = "#fff6cf";
      disc(ctx, fx, y - tall, r * 0.5);
    }
    return;
  }
  if (kind === "warm") {
    // A wall of ice that sinks away
    const tall = 128 * (1 - e);
    if (tall < 2) return;
    glow(ctx, x, y - tall / 2, 110, "#8fd8ff", 0.4);
    for (let i = 0; i < 5; i++) {
      const bx = x - 40 + i * 20;
      const top = tall * (0.62 + hash(i, 3) * 0.45);
      const g = ctx.createLinearGradient(0, y - top, 0, y);
      g.addColorStop(0, "rgba(235,251,255,0.95)");
      g.addColorStop(1, "rgba(120,190,235,0.85)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx - 14, y + 4);
      ctx.lineTo(bx - 10, y - top * 0.8);
      ctx.lineTo(bx + 1, y - top);
      ctx.lineTo(bx + 12, y - top * 0.76);
      ctx.lineTo(bx + 15, y + 4);
      ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    glint(ctx, x - 8, y - tall * 0.62, 7 + Math.sin(t * 4) * 2, 0);
    return;
  }
  // A door with no wall, and a lock shaped like a heart
  glow(ctx, x, y - 70, 100 + e * 60, e > 0.1 ? "#ffd98f" : "#b48bea", 0.35 + e * 0.4);
  ctx.fillStyle = "#fff1c9";
  ctx.beginPath();
  ctx.roundRect(x - 33, y - 126, 66, 128, [33, 33, 0, 0]);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(x + side * 33, 0);
    ctx.scale(-side * (1 - e * 0.86), 1);
    ctx.fillStyle = "#6b3f63";
    ctx.beginPath();
    ctx.moveTo(0, y + 2);
    ctx.lineTo(0, y - 92);
    ctx.quadraticCurveTo(4, y - 124, 33, y - 126);
    ctx.lineTo(33, y + 2);
    ctx.fill();
    ctx.strokeStyle = "#ffd98f";
    ctx.lineWidth = 1.6;
    ctx.globalAlpha *= 0.7;
    for (let i = 0; i < 3; i++) rune(ctx, 15, y - 28 - i * 26, 7, 0, i * 7 + side + 4);
    ctx.restore();
  }
  ctx.strokeStyle = "#d9a15b";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 36, y + 2);
  ctx.lineTo(x - 36, y - 92);
  ctx.arc(x, y - 92, 36, Math.PI, TAU);
  ctx.lineTo(x + 36, y + 2);
  ctx.stroke();
  if (e < 0.4) heart(ctx, x, y - 62, 11, "#ffd98f");
}

/**
 * The Gloom: a small sulking storm of a creature. `mood` runs 0 (grumpy) to
 * 3 (friend); it holds the last star until then.
 */
export function gloom(ctx: Ctx, x: number, y: number, t: number, mood: number, size = 1) {
  const joy = Math.min(1, mood / 3);
  const mix = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * joy)).join(",")})`;
  ctx.save();
  ctx.translate(x, y - 8 + Math.sin(t * 2.2) * 5);
  ctx.scale(size, size);
  glow(ctx, 0, -48, 120, joy > 0.9 ? "#ffb3d1" : "#7a5fc0", 0.5);
  ctx.fillStyle = mix([70, 58, 116], [255, 196, 220]);
  ctx.beginPath();
  ctx.moveTo(-44, 0);
  ctx.bezierCurveTo(-58, -70, -34, -104, 0, -104);
  ctx.bezierCurveTo(34, -104, 58, -70, 44, 0);
  for (let i = 0; i < 5; i++) {
    const bx = 44 - i * 17.6;
    ctx.quadraticCurveTo(bx - 4.4, 13 + Math.sin(t * 4 + i) * 4, bx - 8.8, 2);
    ctx.quadraticCurveTo(bx - 13.2, -7, bx - 17.6, 0);
  }
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = mix([70, 58, 116], [255, 196, 220]);
    disc(ctx, side * 30, -98, 11, 15, side * 0.5);
    if (joy > 0.9) {
      ctx.strokeStyle = "#5a2f4d";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(side * 16, -60, 6, Math.PI, TAU);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#ffe9a8";
      disc(ctx, side * 16, -62, 10, 11);
      ctx.fillStyle = "#2c2346";
      disc(ctx, side * 16 - 3, -60, 5, 6.5);
      ctx.strokeStyle = "#2c2346";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(side * 27, -78 + joy * 4);
      ctx.lineTo(side * 7, -72 - joy * 8);
      ctx.stroke();
    }
    ctx.fillStyle = `rgba(255,120,150,${0.15 + joy * 0.4})`;
    disc(ctx, side * 28, -46, 7, 4.5);
  }
  ctx.strokeStyle = joy > 0.9 ? "#5a2f4d" : "#2c2346";
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (joy > 0.5) ctx.arc(0, -47, 7, 0.2, Math.PI - 0.2);
  else ctx.arc(0, -36, 7, Math.PI + 0.3, TAU - 0.3);
  ctx.stroke();
  if (joy < 0.95) star(ctx, 0, -18, 13, t);
  ctx.restore();
}

/** The last star. */
export function star(ctx: Ctx, x: number, y: number, size: number, t: number) {
  glow(ctx, x, y, size * 4.5, AMBER, 0.8 + Math.sin(t * 4) * 0.15);
  ctx.fillStyle = "#ffe27a";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU - Math.PI / 2 + Math.sin(t * 1.5) * 0.12;
    const r = i % 2 ? size * 0.5 : size;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALE;
  disc(ctx, x - size * 0.2, y - size * 0.2, size * 0.18);
}

/** Two shy eyes that sink out of sight as she comes near. */
export function peek(ctx: Ctx, x: number, y: number, t: number, hide: number) {
  if (hide >= 1) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 60, y - 140, 120, 140);
  ctx.clip();
  gloom(ctx, x, y + 52 + smooth(hide) * 90, t, 0, 0.85);
  ctx.restore();
  // The bush it hides behind
  ctx.fillStyle = "#2c5a56";
  for (const [ox, r] of [[-34, 25], [0, 32], [34, 25]]) disc(ctx, x + ox, y - r * 0.55, r, r * 0.9);
}

/** Nobody knows what is inside until she touches it. */
export function potion(ctx: Ctx, x: number, y: number, t: number) {
  const hue = ["#ff8fb1", "#8fd8cf", "#c3a0ff", "#ffc46b"][Math.floor(t * 1.5) % 4];
  glow(ctx, x, y, 48, hue, 0.75);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 2.6) * 0.16);
  ctx.fillStyle = "rgba(240,250,255,0.55)";
  ctx.fillRect(-5, -21, 10, 13);
  disc(ctx, 0, 3, 16);
  ctx.fillStyle = hue;
  ctx.beginPath();
  ctx.arc(0, 3, 13.5, -0.1, Math.PI + 0.1);
  ctx.fill();
  ctx.fillStyle = "#a8743a";
  ctx.fillRect(-6, -26, 12, 7);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 17px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("?", 0, 9);
  ctx.restore();
}
