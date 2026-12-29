import type { Paint } from "@/components/magic/MagicCanvas";
import { AMBER, clamp, glint, glow, hash, lantern, moon, moth, MOON, PALE, rune, smooth, TAU, VIOLET } from "@/components/magic/draw";

type Ctx = CanvasRenderingContext2D;

const stars = (ctx: Ctx, w: number, h: number, t: number, count: number, seed = 0, color = PALE) => {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const beat = 0.5 + 0.5 * Math.sin(t * (0.5 + hash(i, seed + 3)) + i * 7);
    ctx.globalAlpha = 0.15 + 0.7 * beat;
    glint(ctx, hash(i, seed + 1) * w, hash(i, seed + 2) * h, 1 + hash(i, seed + 4) * 2.4 * beat, 0);
  }
  ctx.globalAlpha = 1;
};

/** Fades the sides and top of a picture so it has no hard frame. */
const feather = (ctx: Ctx, w: number, h: number, side = 0.16, top = 0) => {
  ctx.globalCompositeOperation = "destination-in";
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(side, "#000");
  g.addColorStop(1 - side, "#000");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const v = ctx.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, `rgba(0,0,0,${top ? 0 : 1})`);
  v.addColorStop(top || 0.01, "#000");
  v.addColorStop(0.8, "#000");
  v.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
};

/* ───────────── Water that mirrors whatever stands above it ───────────── */

/** Draws `land` above the waterline and its rippling reflection below. */
const mirrored = (line: number, land: (ctx: Ctx, w: number, horizon: number, t: number) => void) => {
  let upper: HTMLCanvasElement | null = null;
  return (ctx: Ctx, w: number, h: number, t: number) => {
    const horizon = Math.round(h * line);
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    upper ??= document.createElement("canvas");
    const pw = Math.round(w * scale);
    const ph = Math.round(horizon * scale);
    if (upper.width !== pw || upper.height !== ph) {
      upper.width = pw;
      upper.height = ph;
    }
    const pen = upper.getContext("2d")!;
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.clearRect(0, 0, w, horizon);
    land(pen, w, horizon, t);
    ctx.drawImage(upper, 0, 0, w, horizon);

    const depth = h - horizon;
    const water = ctx.createLinearGradient(0, horizon, 0, h);
    water.addColorStop(0, "#1b3b4c");
    water.addColorStop(0.5, "#102636");
    water.addColorStop(1, "#0d1927");
    ctx.fillStyle = water;
    ctx.fillRect(0, horizon, w, depth);
    const strip = 3;
    for (let y = 0; y < depth; y += strip) {
      const k = y / depth;
      const from = horizon - (y + strip) * 1.5;
      if (from < 0) break;
      ctx.globalAlpha = 0.62 * (1 - k) ** 1.1;
      const sway = Math.sin(y * 0.32 - t * 2) * (1 + k * 9) + Math.sin(y * 0.11 + t * 1.1) * k * 7;
      ctx.drawImage(upper, 0, from * scale, pw, strip * 1.5 * scale, sway, horizon + y, w, strip + 0.6);
    }
    ctx.globalAlpha = 1;
    // Silver threads on the surface
    ctx.strokeStyle = "rgba(190,230,226,0.24)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 34; i++) {
      const y = horizon + hash(i, 2) ** 1.5 * depth * 0.9 + 2;
      const x = ((hash(i, 1) * w + t * (4 + hash(i, 4) * 8)) % (w + 80)) - 40;
      const len = (8 + hash(i, 3) * 38) * (0.5 + 0.5 * Math.sin(t + i));
      ctx.beginPath();
      ctx.moveTo(x - len, y);
      ctx.quadraticCurveTo(x, y + 1.5, x + len, y);
      ctx.stroke();
    }
  };
};

const ridge = (ctx: Ctx, w: number, base: number, height: number, seed: number, color: string, trees = false) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, base + 1);
  for (let x = 0; x <= w + 6; x += 6) {
    const n = 0.5 + 0.28 * Math.sin(x * 0.0061 + seed) + 0.17 * Math.sin(x * 0.0163 + seed * 2.3) + 0.05 * Math.sin(x * 0.051 + seed);
    ctx.lineTo(x, base - n * height);
  }
  ctx.lineTo(w, base + 1);
  ctx.fill();
  if (!trees) return;
  for (let i = 0; i < w / 9; i++) {
    const x = i * 9 + hash(i, seed) * 8;
    const n = 0.5 + 0.28 * Math.sin(x * 0.0061 + seed) + 0.17 * Math.sin(x * 0.0163 + seed * 2.3);
    const tall = 9 + hash(i, seed + 1) * 17;
    const y = base - n * height + 3;
    ctx.beginPath();
    ctx.moveTo(x - tall * 0.24, y);
    ctx.lineTo(x, y - tall);
    ctx.lineTo(x + tall * 0.24, y);
    ctx.fill();
  }
};

/* ───────────── The Lanternmere school, on its rock in the lake ───────────── */

/** One tower of the school: leaning walls, lit windows and a bent, wide-brimmed roof. */
const turret = (ctx: Ctx, x: number, base: number, width: number, height: number, bend: number, t: number, seed: number) => {
  const top = base - height;
  const wall = ctx.createLinearGradient(x - width / 2, 0, x + width / 2, 0);
  wall.addColorStop(0, "#5b7484");
  wall.addColorStop(0.35, "#33495c");
  wall.addColorStop(1, "#172838");
  ctx.fillStyle = wall;
  ctx.beginPath();
  ctx.moveTo(x - width * 0.58, base);
  ctx.lineTo(x - width * 0.42, top);
  ctx.lineTo(x + width * 0.42, top);
  ctx.lineTo(x + width * 0.58, base);
  ctx.fill();
  for (let i = 0; i < height / 34 - 0.6; i++) {
    const wy = top + 20 + i * 34;
    const wx = x + (hash(i, seed) - 0.5) * width * 0.4;
    const lit = hash(i, seed + 4) > 0.22 ? 0.78 + 0.22 * Math.sin(t * (1 + hash(i, seed) * 2) + i * 4 + seed) : 0;
    ctx.fillStyle = lit ? `rgba(255,200,112,${lit})` : "#0f1d2b";
    const ww = Math.max(2.4, width * 0.085);
    ctx.beginPath();
    ctx.arc(wx, wy, ww, Math.PI, 0);
    ctx.lineTo(wx + ww, wy + ww * 2.4);
    ctx.lineTo(wx - ww, wy + ww * 2.4);
    ctx.fill();
    if (lit) glow(ctx, wx, wy + ww, width * 0.5, AMBER, 0.32 * lit);
  }
  const rise = width * 1.75;
  const roof = ctx.createLinearGradient(x - width, 0, x + width, 0);
  roof.addColorStop(0, "#7d5fae");
  roof.addColorStop(0.45, "#4b3576");
  roof.addColorStop(1, "#271c47");
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - width * 0.78, top + 3);
  ctx.quadraticCurveTo(x - width * 0.22, top - rise * 0.22, x + bend, top - rise);
  ctx.quadraticCurveTo(x + width * 0.3, top - rise * 0.22, x + width * 0.78, top + 3);
  ctx.quadraticCurveTo(x, top + width * 0.2, x - width * 0.78, top + 3);
  ctx.fill();
  ctx.fillStyle = PALE;
  glint(ctx, x + bend, top - rise - 5, 5.5, 0);
};

export function academy(focus = 0.72): Paint {
  const land = (ctx: Ctx, w: number, horizon: number, t: number) => {
    const s = horizon / 480;
    const cx = w * focus;
    const mx = cx - Math.min(170 * s, w * 0.3);
    stars(ctx, w, horizon * 0.75, t, Math.round(w / 14), 40);
    moon(ctx, mx, 118 * s, 52 * s);
    for (let i = 0; i < 5; i++) {
      const x = ((hash(i, 7) * w * 1.4 + t * (3 + i)) % (w * 1.4)) - w * 0.2;
      ctx.save();
      ctx.translate(x, (80 + i * 42) * s);
      ctx.scale(3.6, 0.42);
      glow(ctx, 0, 0, 60 * s, "#7da5b5", 0.2);
      ctx.restore();
    }
    ridge(ctx, w, horizon, 150 * s, 1.7, "#1b3547");
    ridge(ctx, w, horizon, 96 * s, 4.1, "#142a3a", true);

    ctx.save();
    ctx.translate(cx, horizon);
    ctx.scale(s, s);
    // The lamp's beams, one towards us and one away
    const turn = t * 0.42;
    for (const half of [0, Math.PI]) {
      const facing = Math.cos(turn + half);
      const reach = Math.sin(turn + half);
      const beam = ctx.createLinearGradient(12, 0, 12 + reach * 640, 0);
      beam.addColorStop(0, `rgba(255,214,140,${0.3 + 0.16 * facing})`);
      beam.addColorStop(1, "rgba(255,214,140,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(12, -318);
      ctx.lineTo(12 + reach * 640, -318 - 58 - 42 * facing);
      ctx.lineTo(12 + reach * 640, -318 + 58 + 42 * facing);
      ctx.fill();
    }
    ctx.fillStyle = "#12222f";
    ctx.beginPath();
    ctx.moveTo(-205, 1);
    ctx.bezierCurveTo(-150, -40, -110, -38, -84, -62);
    ctx.bezierCurveTo(-30, -78, 60, -80, 108, -56);
    ctx.bezierCurveTo(140, -44, 172, -20, 214, 1);
    ctx.fill();
    turret(ctx, -84, -44, 38, 112, -12, t, 1);
    turret(ctx, 128, -32, 34, 92, 13, t, 2);
    turret(ctx, 76, -48, 46, 168, 11, t, 3);
    turret(ctx, -42, -52, 42, 176, -9, t, 5);
    // Covered bridge between two towers
    ctx.fillStyle = "#294052";
    ctx.fillRect(-26, -170, 86, 13);
    ctx.fillStyle = "rgba(255,200,112,0.85)";
    for (let i = 0; i < 7; i++) ctx.fillRect(-20 + i * 12, -167, 5, 6);
    // Lantern tower
    const wall = ctx.createLinearGradient(-24, 0, 50, 0);
    wall.addColorStop(0, "#7990a0");
    wall.addColorStop(0.4, "#40586b");
    wall.addColorStop(1, "#1b2e3f");
    ctx.fillStyle = wall;
    ctx.beginPath();
    ctx.moveTo(-23, -46);
    ctx.lineTo(-9, -290);
    ctx.lineTo(33, -290);
    ctx.lineTo(47, -46);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = `rgba(255,204,120,${0.7 + 0.3 * Math.sin(t * 1.4 + i * 2)})`;
      ctx.beginPath();
      ctx.arc(12 + Math.sin(i * 1.3) * 9, -262 + i * 34, 4, Math.PI, 0);
      ctx.lineTo(16 + Math.sin(i * 1.3) * 9, -252 + i * 34);
      ctx.lineTo(8 + Math.sin(i * 1.3) * 9, -252 + i * 34);
      ctx.fill();
      glow(ctx, 12 + Math.sin(i * 1.3) * 9, -258 + i * 34, 20, AMBER, 0.32);
    }
    ctx.fillStyle = "#22384a";
    ctx.fillRect(-19, -296, 62, 9);
    const room = ctx.createLinearGradient(0, -340, 0, -296);
    room.addColorStop(0, "#ffbd5e");
    room.addColorStop(1, "#fff6d8");
    ctx.fillStyle = room;
    ctx.fillRect(-8, -338, 40, 42);
    ctx.fillStyle = "#22384a";
    for (let i = 0; i < 4; i++) ctx.fillRect(-9 + i * 13, -338, 2.4, 42);
    ctx.fillStyle = "#4b3576";
    ctx.beginPath();
    ctx.moveTo(-26, -335);
    ctx.quadraticCurveTo(0, -356, 2, -404);
    ctx.quadraticCurveTo(28, -356, 50, -335);
    ctx.fill();
    const pulse = 0.85 + 0.15 * Math.sin(t * 1.9);
    glow(ctx, 12, -318, 150, AMBER, 0.65 * pulse);
    glow(ctx, 12, -318, 46, PALE, 0.95 * pulse);
    ctx.fillStyle = PALE;
    glint(ctx, 2, -411, 9, t * 0.5);
    ctx.restore();
  };
  const scene = mirrored(0.8, land);

  return (ctx, { w, h, t, pointer }) => {
    ctx.globalAlpha = smooth(t / 1.6);
    scene(ctx, w, h, t);
    const s = (h * 0.8) / 480;
    const cx = w * focus;
    // Lanterns set free from the shore
    for (let i = 0; i < 13; i++) {
      const life = (t * (0.018 + hash(i, 61) * 0.016) + hash(i, 62)) % 1;
      let x = cx + (hash(i, 63) - 0.5) * Math.min(w * 0.9, 780 * s) + Math.sin(t * 0.5 + i * 3) * 14;
      const y = h * 0.8 - life * h * 0.8;
      if (pointer) x += clamp(1 - Math.hypot(pointer.x - x, pointer.y - y) / 130) * Math.sign(x - pointer.x || 1) * 30;
      ctx.globalAlpha = Math.min(1, life * 8, (1 - life) * 4);
      lantern(ctx, x, y, (4 + hash(i, 64) * 6) * s, 0.8 + 0.2 * Math.sin(t * 5 + i));
    }
    ctx.globalAlpha = 1;
    // Moon moths circling the lamp
    for (let i = 0; i < 5; i++) {
      const a = t * (0.35 + i * 0.05) + i * 1.3;
      const x = cx + 12 * s + Math.cos(a) * (62 + i * 19) * s;
      const y = h * 0.8 - 318 * s + Math.sin(a * 1.3) * (32 + i * 9) * s;
      moth(ctx, x, y, (7 + i) * s, Math.sin(a) * 0.6, Math.abs(Math.sin(t * 6 + i * 2)));
    }
    feather(ctx, w, h, 0.04, 0.12);
  };
}

/* ───────────── Orrery ───────────── */

/** A brass model of the heavens, its arms turning at their own pace. */
export const orrery: Paint = (ctx, { w, h, t, pointer }) => {
  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w * 0.47, h * 0.86);
  const born = smooth(t / 2.6);
  stars(ctx, w, h, t, 70, 90);
  const tilt = 0.36 + (pointer ? clamp((pointer.y - cy) / h, -0.5, 0.5) * 0.16 : 0);
  const lean = -0.13 + (pointer ? clamp((pointer.x - cx) / w, -0.5, 0.5) * 0.2 : 0);
  const at = (r: number, a: number): [number, number] => {
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r * tilt;
    return [cx + x * Math.cos(lean) - y * Math.sin(lean), cy + x * Math.sin(lean) + y * Math.cos(lean)];
  };
  const bodies = [
    { r: 0.27, size: 0.027, speed: 0.95, color: "#9fdcc6" },
    { r: 0.42, size: 0.043, speed: 0.6, color: "#e58d6b" },
    { r: 0.58, size: 0.036, speed: 0.42, color: "#b48bea", ring: true },
    { r: 0.75, size: 0.056, speed: 0.28, color: "#72b4da", moon: true },
    { r: 0.92, size: 0.031, speed: 0.2, color: "#f3cf94" },
  ];
  const planets = bodies.map((b, i) => {
    const a = t * b.speed + i * 2.1 - (1 - born) * 5;
    const [x, y] = at(b.r * R * born, a);
    return { ...b, a, x, y, i };
  });
  const drawPlanet = (p: (typeof planets)[number]) => {
    const size = p.size * R * (1 + 0.16 * Math.sin(p.a)) * born;
    ctx.strokeStyle = "rgba(217,161,91,0.5)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    glow(ctx, p.x, p.y, size * 3.2, p.color, 0.45);
    const g = ctx.createRadialGradient(p.x - (p.x - cx) * 0.05, p.y - size * 0.4, size * 0.1, p.x, p.y, size);
    g.addColorStop(0, "#fffbe9");
    g.addColorStop(0.35, p.color);
    g.addColorStop(1, "#1a2440");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, size, 0, TAU);
    ctx.fill();
    if (p.ring) {
      ctx.strokeStyle = "#f3cf94";
      ctx.lineWidth = size * 0.16;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, size * 1.9, size * 0.55, -0.35, -0.25, Math.PI + 0.25);
      ctx.stroke();
    }
    if (p.moon) {
      ctx.fillStyle = PALE;
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(t * 2) * size * 1.8, p.y + Math.sin(t * 2) * size * 0.8, size * 0.2, 0, TAU);
      ctx.fill();
    }
  };
  for (const p of planets) {
    for (let i = 0; i < 72; i++) {
      const a = p.a - (i / 72) * TAU;
      const [x0, y0] = at(p.r * R * born, a);
      const [x1, y1] = at(p.r * R * born, a - TAU / 72);
      ctx.strokeStyle = i < 26 ? p.color : "#d9a15b";
      ctx.globalAlpha = i < 26 ? 0.9 - i * 0.03 : 0.17;
      ctx.lineWidth = i < 26 ? 2.4 - i * 0.06 : 0.8;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 0.75 * born;
  ctx.strokeStyle = "#e0b476";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 36; i++) {
    const [x, y] = at(1.06 * R, (i / 36) * TAU + t * 0.05);
    rune(ctx, x, y, R * 0.018, lean, i + 3);
  }
  ctx.globalAlpha = 1;
  planets.filter((p) => Math.sin(p.a) < 0).forEach(drawPlanet);
  glow(ctx, cx, cy, R * 0.5, AMBER, 0.6 * born);
  ctx.fillStyle = "#ffd88f";
  glint(ctx, cx, cy, R * 0.17 * born, t * 0.2);
  glint(ctx, cx, cy, R * 0.13 * born, -t * 0.16 + 0.4);
  glow(ctx, cx, cy, R * 0.14, "#ffffff", born);
  planets.filter((p) => Math.sin(p.a) >= 0).forEach(drawPlanet);
};

/* ───────────── Seeing-glass ───────────── */

/** A glass globe on a brass stand, with a small universe turning inside. */
export const orb: Paint = (ctx, { w, h, t, pointer }) => {
  const R = Math.min(w * 0.3, h * 0.38);
  const cx = w / 2;
  const cy = h * 0.45;
  glow(ctx, cx, cy, R * 2.3, VIOLET, 0.4 + 0.08 * Math.sin(t * 1.3));
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  const deep = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
  deep.addColorStop(0, "#2b2358");
  deep.addColorStop(1, "#0a1626");
  ctx.fillStyle = deep;
  ctx.fill();
  ctx.clip();
  const lookX = pointer ? clamp((pointer.x - cx) / w, -0.5, 0.5) * R * 0.3 : 0;
  ctx.translate(cx + lookX, cy);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 5; i++) glow(ctx, Math.cos(t * 0.22 + i * 1.3) * R * 0.55, Math.sin(t * 0.3 + i * 2.1) * R * 0.4, R * 0.75, i % 2 ? "#3c7f9a" : "#7a46b0", 0.42);
  for (let i = 0; i < 300; i++) {
    const r = Math.sqrt(hash(i, 1)) * R * 1.05;
    const a = (i % 2) * Math.PI + (r / R) * 4.2 + t * (0.5 - (r / R) * 0.28) + (hash(i, 2) - 0.5) * 0.9;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r * 0.48 + x * 0.24;
    glow(ctx, x, y, 2 + hash(i, 3) * 5, i % 3 ? "#d5bcff" : AMBER, 0.45 + 0.45 * Math.sin(t * 2 + i));
  }
  glow(ctx, 0, 0, R * 0.42, PALE, 0.9);
  ctx.restore();
  ctx.strokeStyle = "rgba(220,240,255,0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineCap = "round";
  ctx.lineWidth = R * 0.045;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.86, 3.5, 4.35);
  ctx.stroke();
  const brass = ctx.createLinearGradient(cx - R, 0, cx + R, 0);
  brass.addColorStop(0, "#6d4420");
  brass.addColorStop(0.4, "#f6d399");
  brass.addColorStop(1, "#7a4d25");
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(cx - R * 0.62, cy + R * 0.8);
  ctx.quadraticCurveTo(cx, cy + R * 1.22, cx + R * 0.62, cy + R * 0.8);
  ctx.quadraticCurveTo(cx + R * 0.42, cy + R * 1.22, cx + R * 0.72, cy + R * 1.42);
  ctx.lineTo(cx - R * 0.72, cy + R * 1.42);
  ctx.quadraticCurveTo(cx - R * 0.42, cy + R * 1.22, cx - R * 0.62, cy + R * 0.8);
  ctx.fill();
  ctx.fillStyle = PALE;
  for (let i = 0; i < 12; i++) {
    const a = t * 0.3 + (i / 12) * TAU;
    ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 2 + i * 3);
    glint(ctx, cx + Math.cos(a) * R * 1.5, cy + Math.sin(a) * R * 1.14, 4 + (i % 3) * 2, a);
  }
};

/* ───────────── Paper boats ───────────── */

/** Each memory is a candle in a paper boat, crossing the moonlit lake. */
export const boats: () => Paint = () => {
  const scene = mirrored(0.6, (ctx, w, horizon, t) => {
    stars(ctx, w, horizon * 0.9, t, 60, 12);
    moon(ctx, w / 2, horizon * (0.98 - 0.52 * smooth(t / 4)), horizon * 0.24);
    ridge(ctx, w, horizon, horizon * 0.34, 2.6, "#1a3446");
    ridge(ctx, w, horizon, horizon * 0.2, 5.2, "#122838", true);
  });
  return (ctx, { w, h, t }) => {
    scene(ctx, w, h, t);
    const fleet = Array.from({ length: 9 }, (_, i) => {
      const depth = 0.08 + (i / 9) * 0.78;
      return { i, depth, x: ((hash(i, 8) * 1.3 + t * (0.007 + depth * 0.012)) % 1.3) * w - w * 0.15, y: h * (0.6 + 0.4 * depth) + Math.sin(t * 1.2 + i) * 2, s: h * (0.022 + depth * 0.055) };
    });
    for (const { i, x, y, s } of fleet) {
      ctx.save();
      ctx.translate(x, y);
      glow(ctx, 0, s * 0.9, s * 2.6, AMBER, 0.28);
      ctx.rotate(Math.sin(t * 1.1 + i * 2) * 0.07);
      ctx.fillStyle = "#d9c49a";
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, 0);
      ctx.lineTo(0, -s * 0.72);
      ctx.lineTo(s * 0.5, 0);
      ctx.fill();
      ctx.fillStyle = "#fbf0d2";
      ctx.beginPath();
      ctx.moveTo(-s * 1.25, -s * 0.28);
      ctx.quadraticCurveTo(0, s * 0.12, s * 1.25, -s * 0.28);
      ctx.lineTo(s * 0.7, s * 0.42);
      ctx.lineTo(-s * 0.7, s * 0.42);
      ctx.fill();
      const f = 0.85 + 0.15 * Math.sin(t * 9 + i * 4);
      glow(ctx, 0, -s * 0.9, s * 2.4, AMBER, 0.75 * f);
      ctx.fillStyle = PALE;
      ctx.beginPath();
      ctx.moveTo(0, -s * (1.1 + 0.25 * f));
      ctx.quadraticCurveTo(s * 0.2, -s * 0.78, 0, -s * 0.68);
      ctx.quadraticCurveTo(-s * 0.2, -s * 0.78, 0, -s * (1.1 + 0.25 * f));
      ctx.fill();
      ctx.restore();
    }
    feather(ctx, w, h, 0.18, 0.16);
  };
};

/* ───────────── 365 lights ───────────── */

/** Exactly 365 lights that spiral out into a flower, one for every reason. */
export const starflower: Paint = (ctx, { w, h, t, pointer }) => {
  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w * 0.46, h * 0.47);
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, cx, cy, R * 1.2, "#7a46b0", 0.35);
  const lit = (t * 26) % 520;
  for (let i = 0; i < 365; i++) {
    const k = i / 365;
    const open = smooth((t - k * 2.2) / 1.3);
    if (!open) continue;
    const a = i * 2.399963 + t * 0.07 + (1 - open) * 3;
    const petal = 1 + 0.17 * Math.cos(a * 8 - t * 0.56) * k;
    const r = Math.sqrt(k) * R * 0.92 * petal * open * (1 + 0.025 * Math.sin(t * 1.4 - k * 7));
    let x = cx + Math.cos(a) * r;
    let y = cy + Math.sin(a) * r;
    if (pointer) {
      const d = Math.hypot(x - pointer.x, y - pointer.y) || 1;
      const push = clamp(1 - d / 80) * 22;
      x += ((x - pointer.x) / d) * push;
      y += ((y - pointer.y) / d) * push;
    }
    const wave = Math.exp(-(((i - lit) / 14) ** 2));
    const color = k < 0.2 ? AMBER : k < 0.6 ? "#f2a3c4" : VIOLET;
    const size = (1.5 + k * 3.1) * (R / 190);
    glow(ctx, x, y, size * (3.4 + wave * 4), color, 0.55 + wave * 0.45);
    ctx.fillStyle = wave > 0.3 ? "#ffffff" : PALE;
    glint(ctx, x, y, size * (1.05 + wave), a);
  }
};

/* ───────────── Wayfinder ───────────── */

/** A compass of turning rings. Its needle would rather follow her than north. */
export const wayfinder: Paint = (ctx, { w, h, t, pointer }) => {
  const R = Math.min(w * 0.42, h * 0.46);
  const born = smooth(t / 1.8);
  ctx.translate(w / 2, h / 2);
  glow(ctx, 0, 0, R * 1.6, MOON, 0.24);
  ctx.scale(0.7 + 0.3 * born, 0.7 + 0.3 * born);
  ctx.globalAlpha = born;
  const brass = ctx.createLinearGradient(-R, -R, R, R);
  brass.addColorStop(0, "#fff0cf");
  brass.addColorStop(0.35, "#c98b45");
  brass.addColorStop(0.65, "#7a4d25");
  brass.addColorStop(1, "#f3cf94");
  const face = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  face.addColorStop(0, "#21485a");
  face.addColorStop(1, "#0d1c2c");
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = brass;
  ctx.lineWidth = R * 0.055;
  ctx.stroke();
  const ring = (r: number, spin: number, count: number, seed: number) => {
    ctx.save();
    ctx.rotate(spin + (1 - born) * 3);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(243,207,148,0.55)";
    ctx.beginPath();
    ctx.arc(0, 0, R * (r + 0.075), 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU;
      const near = 0.5 + 0.5 * Math.sin(t * 1.5 + i * 1.7);
      ctx.strokeStyle = near > 0.85 ? "#fff6df" : "#d9a15b";
      rune(ctx, Math.sin(a) * R * r, -Math.cos(a) * R * r, R * 0.036, a, i + seed);
    }
    ctx.restore();
  };
  ring(0.86, t * 0.06, 24, 50);
  ring(0.67, -t * 0.1, 16, 90);
  ctx.save();
  ctx.rotate(t * 0.04);
  for (let i = 0; i < 8; i++) {
    const long = i % 2 ? 0.3 : 0.52;
    ctx.save();
    ctx.rotate((i / 8) * TAU);
    for (const side of [-1, 1]) {
      ctx.fillStyle = side < 0 ? "#6f56a6" : "#3a2c66";
      ctx.beginPath();
      ctx.moveTo(0, -R * long);
      ctx.lineTo(side * R * 0.075, -R * 0.1);
      ctx.lineTo(0, 0);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
  const aim = pointer ? Math.atan2(pointer.x - w / 2, -(pointer.y - h / 2)) : Math.sin(t * 0.5) * 1.3;
  ctx.rotate(aim + Math.sin(t * 5) * 0.03 + (1 - born) * 9);
  glow(ctx, 0, -R * 0.55, R * 0.3, AMBER, 0.7);
  ctx.fillStyle = "#ffd88f";
  ctx.beginPath();
  ctx.moveTo(0, -R * 0.64);
  ctx.lineTo(R * 0.055, 0);
  ctx.lineTo(-R * 0.055, 0);
  ctx.fill();
  ctx.fillStyle = "#a9dcd6";
  ctx.beginPath();
  ctx.moveTo(0, R * 0.44);
  ctx.lineTo(R * 0.055, 0);
  ctx.lineTo(-R * 0.055, 0);
  ctx.fill();
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.07, 0, TAU);
  ctx.fill();
};

/* ───────────── Moonflower ───────────── */

/** A pale flower that opens over dark water and lets its light go. */
export const moonflower: Paint = (ctx, { w, h, t }) => {
  const S = Math.min(w * 0.4, h * 0.52);
  const cx = w / 2;
  const cy = h * 0.68;
  const open = smooth((t - 0.3) / 4);
  glow(ctx, cx, cy - S * 0.3, S * 1.7, VIOLET, 0.42);
  ctx.strokeStyle = MOON;
  for (let i = 0; i < 5; i++) {
    const k = (t * 0.13 + i / 5) % 1;
    ctx.globalAlpha = (1 - k) * 0.4;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy + S * 0.13, S * (0.4 + k * 1.05), S * (0.07 + k * 0.17), 0, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const layers = [
    { n: 11, len: 1.0, wide: 0.2, spread: 1.42, a: "#5d49a0", b: "#cdb8ff" },
    { n: 9, len: 0.88, wide: 0.2, spread: 1.08, a: "#8462bd", b: "#ead9ff" },
    { n: 7, len: 0.74, wide: 0.18, spread: 0.72, a: "#b385d2", b: "#fff2fb" },
    { n: 5, len: 0.56, wide: 0.15, spread: 0.36, a: "#e2a8cd", b: "#ffffff" },
  ];
  layers.forEach((l, j) => {
    const order = Array.from({ length: l.n }, (_, i) => i - (l.n - 1) / 2).sort((p, q) => Math.abs(q) - Math.abs(p));
    for (const i of order) {
      const turn = (i / ((l.n - 1) / 2)) * l.spread * (0.12 + 0.88 * open) + Math.sin(t * 0.8 + i + j) * 0.018;
      const len = S * l.len * (0.62 + 0.38 * open);
      const wide = S * l.wide * (0.55 + 0.45 * open);
      ctx.save();
      ctx.translate(cx, cy + S * 0.1);
      ctx.rotate(turn);
      const g = ctx.createLinearGradient(0, 0, 0, -len);
      g.addColorStop(0, l.a);
      g.addColorStop(1, l.b);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-wide * 1.25, -len * 0.35, -wide * 0.8, -len * 0.8, 0, -len);
      ctx.bezierCurveTo(wide * 0.8, -len * 0.8, wide * 1.25, -len * 0.35, 0, 0);
      ctx.fill();
      ctx.strokeStyle = "rgba(60,35,105,0.3)";
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -len * 0.12);
      ctx.lineTo(0, -len * 0.82);
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.stroke();
      ctx.restore();
    }
  });
  glow(ctx, cx, cy - S * 0.26, S * 0.75, AMBER, 0.8 * open);
  for (let i = 0; i < 46; i++) {
    const life = (t * (0.07 + hash(i, 2) * 0.07) + hash(i, 3)) % 1;
    const x = cx + (hash(i, 4) - 0.5) * S * (0.3 + life * 2.2) + Math.sin(t + i) * 9;
    glow(ctx, x, cy - S * 0.3 - life * S * 1.1, 4 + hash(i, 5) * 7, i % 3 ? AMBER : MOON, open * Math.sin(life * Math.PI));
  }
};

/* ───────────── Moon moth ───────────── */

/** The messenger of Lanternmere, trailing light from its wings. */
export const messenger: Paint = (ctx, { w, h, t, pointer }) => {
  const s = Math.min(w * 0.25, h * 0.38);
  const arrive = smooth(t / 2.4);
  const x = w / 2 + Math.sin(t * 0.7) * w * 0.05 * arrive + (1 - arrive) * w * 0.4 + (pointer ? clamp((pointer.x - w / 2) / w, -0.5, 0.5) * 34 : 0);
  const y = h * 0.44 + Math.sin(t * 1.4) * h * 0.035 - (1 - arrive) * h * 0.4;
  glow(ctx, x, y, s * 2.2, MOON, 0.42);
  for (let i = 0; i < 44; i++) {
    const life = (t * 0.22 + hash(i, 1)) % 1;
    const px = x + (hash(i, 2) - 0.5) * s * 2.3 + Math.sin(t + i) * 10;
    glow(ctx, px, y + life * h * 0.55, 3 + hash(i, 3) * 6, i % 2 ? AMBER : MOON, Math.sin(life * Math.PI) * 0.85);
  }
  moth(ctx, x, y, s, Math.sin(t * 0.7) * 0.12, 0.62 + 0.38 * Math.sin(t * 2.6) ** 2, true);
};

/* ───────────── Wish lanterns ───────────── */

/** A sky full of lanterns; every one is carrying somebody's wish. */
export const wishes: Paint = (ctx, { w, h, t, pointer }) => {
  stars(ctx, w, h, t, 40, 30);
  const flock = Array.from({ length: 24 }, (_, i) => i);
  for (const i of flock) {
    const near = i / 24;
    const life = (t * (0.022 + near * 0.03) + hash(i, 1)) % 1;
    const size = h * (0.013 + near * 0.05);
    let x = hash(i, 2) * w + Math.sin(t * 0.4 + i * 2) * 20;
    const y = h * 1.12 - life * h * 1.25;
    if (pointer) {
      const d = Math.hypot(x - pointer.x, y - pointer.y);
      x += Math.sign(x - pointer.x || 1) * clamp(1 - d / 110) * 34;
    }
    ctx.save();
    ctx.globalAlpha = 0.4 + near * 0.6;
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 0.9 + i) * 0.1);
    lantern(ctx, 0, 0, size, 0.82 + 0.18 * Math.sin(t * 6 + i * 5));
    ctx.restore();
  }
  feather(ctx, w, h, 0.12, 0.2);
};

/* ───────────── Firefly heart ───────────── */

/** Fireflies that keep finding their way back to the same shape. */
export const fireflies: Paint = (ctx, { w, h, t, pointer }) => {
  const s = Math.min(w * 0.36, h * 0.42);
  const b = t % 1.5;
  const beat = 1 + 0.07 * Math.exp(-(((b - 0.12) / 0.08) ** 2)) + 0.045 * Math.exp(-(((b - 0.4) / 0.1) ** 2));
  glow(ctx, w / 2, h * 0.47, s * 1.6 * beat, "#8d4fc4", 0.36);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 280; i++) {
    const a = (i / 280) * TAU + t * 0.06;
    const gather = smooth((t - hash(i, 1) * 1.2) / 2);
    const inner = i % 4 ? 1 : 0.35 + hash(i, 2) * 0.6;
    const hx = Math.sin(a) ** 3 * inner;
    const hy = (-(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16) * inner;
    const wander = 7 + (1 - gather) * w * 0.4;
    let x = w / 2 + hx * s * beat + Math.sin(t * 1.1 + i * 5.3) * wander;
    let y = h * 0.47 + hy * s * beat + Math.cos(t * 0.9 + i * 3.1) * wander * 0.7;
    if (pointer) {
      const d = Math.hypot(x - pointer.x, y - pointer.y) || 1;
      const push = clamp(1 - d / 90) * 36;
      x += ((x - pointer.x) / d) * push;
      y += ((y - pointer.y) / d) * push;
    }
    const blink = 0.45 + 0.55 * Math.sin(t * 2.2 + i * 1.9) ** 2;
    glow(ctx, x, y, 5 + hash(i, 4) * 9, i % 5 ? AMBER : VIOLET, blink);
  }
};

/* ───────────── Sigil ───────────── */

/** Rings of invented letters behind the sealed letter. The right word wakes them. */
export function sigil(awake: boolean): Paint {
  let from: number | null = null;
  return (ctx, { w, h, t }) => {
    if (awake) from ??= t;
    const power = from === null ? 0 : smooth((t - from) / 2);
    const R = Math.min(w * 0.62, h * 0.44);
    ctx.translate(w / 2, h * 0.52);
    glow(ctx, 0, 0, R * 1.5, power > 0.5 ? AMBER : VIOLET, 0.2 + power * 0.4);
    const rings = [{ r: 1, n: 40, v: 0.05 }, { r: 0.8, n: 28, v: -0.08 }, { r: 0.6, n: 18, v: 0.12 }];
    rings.forEach(({ r, n, v }, j) => {
      const drawn = smooth((t - j * 0.5) / 2.4);
      ctx.save();
      ctx.rotate(t * v + power * power * (j % 2 ? -5 : 5));
      ctx.strokeStyle = power > 0.4 ? "#ffd88f" : "#a58bd6";
      ctx.globalAlpha = 0.45 + power * 0.5;
      ctx.lineWidth = 1.2;
      for (const edge of [0.075, -0.075]) {
        ctx.beginPath();
        ctx.arc(0, 0, R * (r + edge), 0, TAU * drawn);
        ctx.stroke();
      }
      for (let i = 0; i < n * drawn; i++) {
        const a = (i / n) * TAU;
        ctx.globalAlpha = (0.35 + 0.4 * Math.sin(t * 1.3 + i * 2.4) ** 2) * (1 + power);
        rune(ctx, Math.cos(a) * R * r, Math.sin(a) * R * r, R * 0.032, a + Math.PI / 2, i + j * 60);
      }
      ctx.restore();
    });
    ctx.rotate(-t * 0.04 + power * 3);
    ctx.globalAlpha = 0.28 + power * 0.5;
    ctx.strokeStyle = power > 0.4 ? "#ffd88f" : "#a58bd6";
    // A seven-pointed star: one point for every chapter
    ctx.beginPath();
    for (let i = 0; i <= 7; i++) {
      const a = ((i * 3) / 7) * TAU;
      ctx.lineTo(Math.cos(a) * R * 0.52, Math.sin(a) * R * 0.52);
    }
    ctx.stroke();
    ctx.globalAlpha = power;
    for (let i = 0; i < 40 && power; i++) {
      const life = (t * 0.4 + hash(i, 1)) % 1;
      glow(ctx, Math.cos(i * 2.4) * R * (0.4 + life), Math.sin(i * 2.4) * R * (0.4 + life), 9, AMBER, (1 - life) * power);
    }
  };
}
