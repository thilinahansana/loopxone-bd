import { AMBER, glint, glow, hash, lantern, moon, PALE, TAU } from "@/components/magic/draw";
import { castle } from "@/components/private/walk/enchanted";
import type { Extra, Fur } from "@/components/private/walk/wardrobe";

/** Everything drawn in "Walk to Me". Feet stand at (x, y); one unit is one pixel at scale 1. */
type Ctx = CanvasRenderingContext2D;

const SKIN = "#f3c9a5";

const wrap = (v: number, span: number) => ((v % span) + span) % span;
const disc = (ctx: Ctx, x: number, y: number, rx: number, ry = rx, turn = 0) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
  ctx.fill();
};

export function heart(ctx: Ctx, x: number, y: number, size: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size * 1.5, y - size * 0.1, x - size * 0.75, y - size * 1.15, x, y - size * 0.35);
  ctx.bezierCurveTo(x + size * 0.75, y - size * 1.15, x + size * 1.5, y - size * 0.1, x, y + size * 0.9);
  ctx.fill();
}

type Pose = { t: number; walking: boolean; airborne?: boolean; happy?: boolean; facing?: 1 | -1; short?: boolean; squash?: number };

/** A small person with a very large head. `short` is the one who waits at the end. */
export function person(ctx: Ctx, x: number, y: number, look: { hair: string; dress: string; extra?: Extra }, pose: Pose) {
  const { t, walking, airborne = false, happy = false, facing = 1, short = false, squash = 0 } = pose;
  const step = airborne ? 0.9 : walking ? Math.sin(t * 13) : 0;
  const bob = airborne ? 0 : walking ? Math.abs(Math.cos(t * 13)) * 2.5 : Math.sin(t * 2.4) * 0.8;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * (1 + squash * 0.16), 1 - squash * 0.16);
  ctx.fillStyle = "rgba(5,12,20,0.28)";
  if (!airborne) disc(ctx, 0, 1, 17, 4);
  ctx.lineCap = "round";

  // Legs and shoes
  for (const side of [-1, 1]) {
    const swing = side * step * 7;
    ctx.strokeStyle = short ? "#2b3a55" : SKIN;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(side * 4, -16);
    ctx.lineTo(side * 4 + swing, -4);
    ctx.stroke();
    ctx.fillStyle = short ? "#6b432c" : "#b3476b";
    disc(ctx, side * 4 + swing + 2, -2.5, 5.5, 3.5);
  }
  ctx.translate(0, -bob);

  if (look.extra === "wings") {
    const beat = 0.75 + 0.25 * Math.sin(t * (airborne ? 26 : 7));
    glow(ctx, -14, -36, 40, "#b8f0ea", 0.35);
    ctx.fillStyle = "rgba(205,248,244,0.82)";
    disc(ctx, -20 * beat, -44, 19 * beat, 10, 0.65);
    disc(ctx, -17 * beat, -27, 14 * beat, 7, -0.45);
    ctx.fillStyle = "rgba(255,190,225,0.6)";
    disc(ctx, -21 * beat, -45, 10 * beat, 5, 0.65);
  }

  // Long hair falls behind her
  if (!short) {
    ctx.fillStyle = look.hair;
    const sway = walking || airborne ? -7 : Math.sin(t * 1.8) * 1.5;
    ctx.beginPath();
    ctx.moveTo(-17, -54);
    ctx.bezierCurveTo(-24 + sway, -38, -22 + sway, -26, -14 + sway, -21);
    ctx.quadraticCurveTo(0, -24, 12, -32);
    ctx.lineTo(15, -54);
    ctx.fill();
  }

  // Body
  ctx.fillStyle = look.dress;
  ctx.beginPath();
  ctx.moveTo(-7, -35);
  ctx.lineTo(7, -35);
  if (short) {
    ctx.lineTo(9, -12);
    ctx.lineTo(-9, -12);
  } else {
    ctx.quadraticCurveTo(9, -22, 16, -12);
    ctx.quadraticCurveTo(8, -8, 0, -11);
    ctx.quadraticCurveTo(-8, -8, -16, -12);
    ctx.quadraticCurveTo(-9, -22, -7, -35);
  }
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  if (short) heart(ctx, 0, -24, 3.6, "#ffe3ad");
  else for (let i = -2; i <= 2; i++) disc(ctx, i * 6, -12.5 + (i % 2 ? 1 : 0), 1.7);

  // Arms: up when happy or flying
  ctx.strokeStyle = SKIN;
  ctx.lineWidth = 5;
  const up = happy || airborne;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 7, -31);
    ctx.lineTo(side * (up ? 17 : 12), up ? -42 + Math.sin(t * 9 + side) * 2 : -21 - side * step * 4);
    ctx.stroke();
  }

  // Head
  ctx.fillStyle = SKIN;
  disc(ctx, 0, -51, 17.5, 16.5);
  ctx.fillStyle = look.hair;
  ctx.beginPath();
  if (short) {
    ctx.moveTo(-18, -49);
    ctx.bezierCurveTo(-22, -74, 18, -78, 18.5, -52);
    ctx.lineTo(13, -59);
    ctx.lineTo(8, -55);
    ctx.lineTo(3, -60);
    ctx.lineTo(-4, -55);
    ctx.lineTo(-11, -58);
  } else {
    ctx.moveTo(-18, -42);
    ctx.bezierCurveTo(-23, -76, 21, -77, 18.5, -46);
    ctx.bezierCurveTo(16, -57, 9, -61, 3, -62);
    ctx.bezierCurveTo(-3, -57, -11, -55, -13, -44);
  }
  ctx.fill();

  // Face, looking the way she walks
  const blink = !happy && t % 3.4 < 0.13;
  ctx.strokeStyle = "#3a2430";
  ctx.lineWidth = 1.8;
  for (const ex of [-3, 9]) {
    if (happy || blink) {
      ctx.beginPath();
      ctx.arc(ex, -48, 3, happy ? Math.PI : 0, happy ? TAU : Math.PI);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#3a2430";
      disc(ctx, ex, -49, 2.7, 3.7);
      ctx.fillStyle = "#ffffff";
      disc(ctx, ex + 0.9, -50.5, 1.1);
    }
  }
  ctx.fillStyle = "rgba(240,110,130,0.45)";
  disc(ctx, -7, -43.5, 3.6, 2.2);
  disc(ctx, 12.5, -43.5, 3.2, 2.2);
  ctx.beginPath();
  ctx.arc(3, -44.5, happy ? 3.2 : 2.2, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Something in her hair
  if (look.extra === "flowers") {
    ["#ffd3e0", "#ffe3ad", "#ff9dbb", "#d6c2ff", "#ffd3e0"].forEach((color, i) => {
      const a = Math.PI * (1.16 + i * 0.17);
      const fx = Math.cos(a) * 17;
      const fy = -52 + Math.sin(a) * 17.5;
      ctx.fillStyle = color;
      for (let p = 0; p < 5; p++) disc(ctx, fx + Math.cos((p / 5) * TAU) * 3, fy + Math.sin((p / 5) * TAU) * 3, 2.5);
      ctx.fillStyle = "#e79a3c";
      disc(ctx, fx, fy, 1.8);
    });
  } else if (look.extra === "crown") {
    glow(ctx, 0, -73, 24, AMBER, 0.6);
    ctx.fillStyle = "#ffd45e";
    ctx.beginPath();
    ctx.moveTo(-12, -65);
    ctx.lineTo(-14, -79);
    ctx.lineTo(-6, -73);
    ctx.lineTo(0, -83);
    ctx.lineTo(6, -73);
    ctx.lineTo(14, -79);
    ctx.lineTo(12, -65);
    ctx.fill();
    ctx.fillStyle = "#fff6df";
    glint(ctx, 0, -84, 5 + Math.sin(t * 5), t);
    heart(ctx, 0, -70, 2.8, "#e2546d");
  } else if (!short) {
    ctx.fillStyle = "#ff8fb1";
    disc(ctx, -14, -66, 6, 4, 0.6);
    disc(ctx, -5, -69, 6, 4, -0.5);
    ctx.fillStyle = "#ffd3e0";
    disc(ctx, -9.5, -67, 2.6);
  }
  ctx.restore();
}

/** Held overhead while she floats down. */
export function umbrella(ctx: Ctx, x: number, y: number, t: number) {
  ctx.save();
  ctx.translate(x + 15, y - 44);
  ctx.rotate(Math.sin(t * 3) * 0.07);
  ctx.strokeStyle = "#8a6238";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, -52);
  ctx.stroke();
  const colors = ["#ff8fb1", "#fff0f5", "#ff8fb1", "#fff0f5"];
  colors.forEach((color, i) => {
    const left = -40 + i * 20;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -62);
    ctx.quadraticCurveTo(left * 1.05, -56, left, -28);
    ctx.quadraticCurveTo(left + 10, -37, left + 20, -28);
    ctx.quadraticCurveTo((left + 20) * 1.05, -56, 0, -62);
    ctx.fill();
  });
  ctx.restore();
}

/** A dozing cloud she can stand on. `y` is its top. */
export function cloud(ctx: Ctx, x: number, y: number, t: number, dip: number) {
  y += Math.sin(t * 1.5 + x) * 1.5 + dip * 6;
  glow(ctx, x, y + 14, 105, "#d6c2ff", 0.28);
  ctx.fillStyle = "#f6efff";
  ctx.beginPath();
  for (const [ox, oy, rx, ry] of [[0, 17, 70, 17], [-40, 14, 27, 15], [-12, 13, 30, 14], [22, 13, 30, 14], [48, 16, 22, 13]]) {
    ctx.moveTo(x + ox + rx, y + oy);
    ctx.ellipse(x + ox, y + oy, rx, ry, 0, 0, TAU);
  }
  ctx.fill();
  ctx.strokeStyle = "#6b5b8c";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  for (const ex of [-8, 8]) {
    ctx.beginPath();
    ctx.arc(x + ex, y + 15, 3, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(240,110,130,0.4)";
  disc(ctx, x - 15, y + 20, 4, 2.4);
  disc(ctx, x + 15, y + 20, 4, 2.4);
}

/** A speech bubble whose tail points down to (x, y). Set the font first. */
export function bubble(ctx: Ctx, x: number, y: number, text: string, open: number) {
  const width = ctx.measureText(text).width + 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(open, open);
  ctx.fillStyle = "#fffaf0";
  ctx.beginPath();
  ctx.roundRect(-width / 2, -42, width, 32, 14);
  ctx.moveTo(-6, -11);
  ctx.lineTo(0, 0);
  ctx.lineTo(7, -11);
  ctx.fill();
  ctx.fillStyle = "#5a2f4d";
  ctx.textAlign = "center";
  ctx.fillText(text, 0, -20.5);
  ctx.restore();
}

/** Petals at dusk, fireflies at night, snow under the moon, petals again at dawn. */
export function weather(ctx: Ctx, w: number, h: number, cam: number, progress: number, t: number) {
  for (let i = 0; i < 26; i++) {
    const at = progress + (hash(i, 31) - 0.5) * 0.12;
    const kind = at < 0.3 ? 0 : at < 0.58 ? 1 : at < 0.82 ? 2 : 0;
    const drift = kind === 1 ? 8 : 26 + hash(i, 32) * 22;
    const x = wrap(hash(i, 33) * w - cam * (0.5 + hash(i, 34) * 0.4) + Math.sin(t + i) * 22, w + 40) - 20;
    const y = kind === 1 ? h * (0.45 + hash(i, 35) * 0.4) + Math.sin(t * 0.9 + i * 2) * 26 : wrap(hash(i, 35) * h + t * drift, h);
    if (kind === 0) {
      ctx.fillStyle = i % 3 ? "rgba(255,190,210,0.8)" : "rgba(255,226,232,0.85)";
      disc(ctx, x, y, 4.6, 2.5, t * 1.3 + i);
    } else if (kind === 1) glow(ctx, x, y, 13, "#ffe08a", 0.35 + 0.65 * Math.sin(t * 2 + i * 1.9) ** 2);
    else {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      disc(ctx, x, y, 1.6 + hash(i, 36) * 1.6);
    }
  }
}

/** Coat, patch and eyes. */
const COATS: Record<Fur, [string, string, string]> = {
  cream: ["#fff6e9", "#e9a868", "#3a2430"],
  grey: ["#c3c8d8", "#8f96ad", "#2c2f45"],
  night: ["#3b3558", "#564d80", "#ffe08a"],
};

export function kitten(ctx: Ctx, x: number, y: number, t: number, walking: boolean, airborne: boolean, fur: Fur = "cream") {
  const [coat, patch, eyes] = COATS[fur];
  const step = airborne ? 0.8 : walking ? Math.sin(t * 16) : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "round";
  ctx.strokeStyle = coat;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.quadraticCurveTo(-21, -13, -18 + Math.sin(t * 4) * 3, -26);
  ctx.stroke();
  for (const [px, side] of [[-7, 1], [-3, -1], [5, 1], [9, -1]]) {
    ctx.beginPath();
    ctx.moveTo(px, -7);
    ctx.lineTo(px + side * step * 4, -1.5);
    ctx.stroke();
  }
  ctx.fillStyle = coat;
  disc(ctx, 0, -10, 12, 7.5);
  ctx.fillStyle = patch;
  disc(ctx, -4, -14, 5, 3, 0.2);
  ctx.fillStyle = coat;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(11 + side * 8, -21);
    ctx.lineTo(11 + side * 7, -31);
    ctx.lineTo(11 + side * 1, -26);
    ctx.fill();
  }
  disc(ctx, 11, -19, 9.5, 8.5);
  ctx.fillStyle = eyes;
  disc(ctx, 9, -19.5, 1.5, 2.1);
  disc(ctx, 16, -19.5, 1.5, 2.1);
  ctx.fillStyle = "#ff8fb1";
  disc(ctx, 13, -16.5, 1.4, 1);
  ctx.restore();
}

/** One of the four hidden letters, in a golden bubble. Set the font first. */
export function letterBubble(ctx: Ctx, x: number, y: number, letter: string, t: number) {
  glow(ctx, x, y, 46, AMBER, 0.7 + Math.sin(t * 4) * 0.2);
  ctx.fillStyle = "rgba(255,240,200,0.92)";
  disc(ctx, x, y, 19);
  ctx.strokeStyle = "#e79a3c";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = "#c13e66";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter, x, y + 1);
  ctx.textBaseline = "alphabetic";
}

/** The path she has just taken, in colour. Points run oldest to newest, heights upwards. */
export function rainbow(ctx: Ctx, path: { x: number; up: number }[], alpha: number) {
  if (path.length < 2) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 5.5;
  ctx.lineJoin = ctx.lineCap = "round";
  ["#ff7e93", "#ffb163", "#ffe57a", "#8fe0a6", "#82c8ff", "#c3a0ff"].forEach((color, i) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    for (const p of path) ctx.lineTo(p.x - 6, -p.up - 44 + i * 5.2);
    ctx.stroke();
  });
  ctx.restore();
}

/** Fast asleep, and best hopped over. */
export function hedgehog(ctx: Ctx, x: number, y: number, t: number) {
  const breath = Math.sin(t * 2 + x) * 0.8;
  ctx.fillStyle = "#6d4a3c";
  ctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI + (i / 14) * Math.PI;
    const r = (i % 2 ? 24 : 18) + breath;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#edc9a2";
  disc(ctx, x - 15, y - 6, 9, 6.5);
  ctx.fillStyle = "#3a2430";
  disc(ctx, x - 24, y - 7, 2.2);
  ctx.strokeStyle = "#3a2430";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x - 16, y - 8, 2.4, 0, Math.PI);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,240,207,0.8)";
  ctx.font = "700 12px sans-serif";
  ctx.fillText("z", x - 24 + Math.sin(t * 2) * 2, y - 24 - ((t * 8) % 12));
}

export function mushroom(ctx: Ctx, x: number, y: number, squash: number) {
  const top = 40 - squash * 14;
  ctx.fillStyle = "#fbeedb";
  ctx.beginPath();
  ctx.roundRect(x - 9, y - top + 8, 18, top - 7, 6);
  ctx.fill();
  glow(ctx, x, y - top, 55, "#f2a3c4", 0.3);
  ctx.fillStyle = "#e0628a";
  ctx.beginPath();
  ctx.ellipse(x, y - top + 12, 32 + squash * 6, 24 - squash * 8, 0, Math.PI, TAU);
  ctx.fill();
  ctx.fillStyle = "#fff0f5";
  disc(ctx, x - 14, y - top + 3, 4.5, 3.5);
  disc(ctx, x + 3, y - top - 4, 5.5, 4);
  disc(ctx, x + 19, y - top + 5, 3.8, 3);
}

/** A lamp post whose lantern holds one memory. */
export function memoryPost(ctx: Ctx, x: number, y: number, t: number, opened: boolean) {
  ctx.strokeStyle = "#8a6238";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 26, y);
  ctx.lineTo(x + 26, y - 122);
  ctx.quadraticCurveTo(x + 24, y - 144, x, y - 140);
  ctx.stroke();
  const swing = Math.sin(t * 2) * 4;
  if (opened) heart(ctx, x + swing, y - 112, 10, "#ff8fb1");
  else {
    lantern(ctx, x + swing, y - 114, 21, 1 + Math.sin(t * 5) * 0.15);
    heart(ctx, x + swing, y - 113, 7.5, "#d4486f");
  }
}

/** The birthday table, with balloons and a string of flags. */
export function party(ctx: Ctx, x: number, y: number, t: number) {
  const colors = ["#ff8fb1", "#ffc46b", "#b48bea", "#8fd8cf"];
  for (let i = 0; i < 5; i++) {
    const bx = x + 62 + i * 17;
    const by = y - 165 - hash(i, 3) * 45 + Math.sin(t * 1.4 + i) * 5;
    ctx.strokeStyle = "rgba(255,240,207,0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, by + 20);
    ctx.quadraticCurveTo(bx + 6, y - 90, x + 96, y - 45);
    ctx.stroke();
    ctx.fillStyle = colors[i % 4];
    disc(ctx, bx, by, 16, 20);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    disc(ctx, bx - 5, by - 7, 3, 5, 0.4);
  }
  for (let i = 0; i < 9; i++) {
    const fx = x - 125 + i * 31;
    const fy = y - 235 + Math.sin((i / 8) * Math.PI) * 26;
    ctx.fillStyle = colors[i % 4];
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + 24, fy);
    ctx.lineTo(fx + 12, fy + 22 + Math.sin(t * 3 + i) * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#fff6e9";
  ctx.beginPath();
  ctx.roundRect(x + 60, y - 38, 74, 38, 4);
  ctx.fill();
  ctx.fillStyle = "#ff8fb1";
  for (let i = 0; i < 5; i++) disc(ctx, x + 67 + i * 15, y - 36, 7.5, 6);
  ctx.fillStyle = "#f7b9cd";
  ctx.fillRect(x + 74, y - 62, 46, 23);
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(x + 74, y - 64, 46, 8);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "#8fd8cf";
    ctx.fillRect(x + 83 + i * 12, y - 75, 3, 11);
    glow(ctx, x + 84.5 + i * 12, y - 79, 15 + Math.sin(t * 9 + i) * 2, AMBER, 0.9);
  }
}

/* ───────────── The world behind her ───────────── */

type Rgb = [number, number, number];
/** Sky top, sky low, far hills, near hills, grass: dusk, violet night, moonlit teal, rosy dawn. */
const HOURS: Rgb[][] = [
  [[44, 42, 96], [240, 150, 140], [112, 84, 140], [70, 66, 118], [62, 112, 102]],
  [[24, 20, 66], [128, 84, 168], [74, 58, 128], [48, 44, 98], [54, 92, 104]],
  [[10, 28, 54], [58, 134, 146], [40, 86, 112], [26, 62, 88], [42, 104, 100]],
  [[86, 74, 150], [255, 190, 170], [172, 122, 168], [118, 92, 148], [92, 144, 116]],
];
const shade = (progress: number, part: number) => {
  const at = Math.min(HOURS.length - 1.001, Math.max(0, progress * (HOURS.length - 1)));
  const i = Math.floor(at);
  const mix = HOURS[i][part].map((v, c) => Math.round(v + (HOURS[i + 1][part][c] - v) * (at - i)));
  return `rgb(${mix.join(",")})`;
};

/** `w`/`h` in units, `cam` the left edge of the view, `ground` the height of the path. */
export function world(ctx: Ctx, w: number, h: number, cam: number, ground: number, progress: number, t: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, shade(progress, 0));
  sky.addColorStop(1, shade(progress, 1));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = PALE;
  for (let i = 0; i < 46; i++) {
    ctx.globalAlpha = 0.25 + 0.6 * Math.sin(t * 1.2 + i * 2.3) ** 2;
    glint(ctx, hash(i, 1) * w, hash(i, 2) * ground * 0.62, 1.5 + hash(i, 3) * 2.8);
  }
  ctx.globalAlpha = 1;
  moon(ctx, w * 0.78, ground * 0.22, 27);

  // Sleepy clouds
  ctx.fillStyle = "rgba(255,236,240,0.2)";
  for (let i = 0; i < 5; i++) {
    const span = w + 240;
    const cx = wrap(hash(i, 7) * span + i * 170 - cam * 0.06 - t * 4, span) - 120;
    const cy = ground * (0.14 + hash(i, 8) * 0.34);
    ctx.beginPath();
    for (const [ox, oy, rx, ry] of [[0, 0, 42, 13], [-14, -9, 18, 14], [13, -12, 21, 17]]) {
      ctx.moveTo(cx + ox + rx, cy + oy);
      ctx.ellipse(cx + ox, cy + oy, rx, ry, 0, 0, TAU);
    }
    ctx.fill();
  }

  castle(ctx, wrap(w * 0.62 - cam * 0.05 + 200, w + 500) - 200, ground - 118, shade(progress, 2), t);

  for (const [part, speed, height, size] of [[2, 0.18, 120, 300], [3, 0.42, 64, 210]]) {
    const shift = cam * speed;
    ctx.fillStyle = shade(progress, part);
    for (let i = Math.floor(shift / size) - 1; i * size - shift < w + size; i++) {
      const x = i * size - shift;
      const tall = height * (0.8 + hash(i, part) * 0.5);
      disc(ctx, x + size / 2, ground + 14, size * 0.72, tall);
      if (part !== 3) continue;
      // A cottage on every third hill, round trees on the rest
      const top = ground + 14 - tall;
      const hx = x + size / 2;
      if (((i % 3) + 3) % 3 === 0) {
        ctx.fillRect(hx - 20, top - 24, 40, 30);
        ctx.beginPath();
        ctx.moveTo(hx - 27, top - 22);
        ctx.lineTo(hx, top - 48);
        ctx.lineTo(hx + 27, top - 22);
        ctx.fill();
        glow(ctx, hx, top - 11, 28, AMBER, 0.7);
        ctx.fillStyle = "#ffd98f";
        ctx.fillRect(hx - 5, top - 17, 10, 11);
        ctx.fillStyle = shade(progress, part);
      } else {
        for (const o of [-34, 22]) {
          ctx.fillRect(hx + o - 3, top - 22, 6, 32);
          disc(ctx, hx + o, top - 32, 18, 21);
        }
      }
    }
  }

  ctx.fillStyle = shade(progress, 4);
  ctx.fillRect(0, ground, w, h - ground);
  for (let i = Math.floor(cam / 26) - 1; i * 26 - cam < w + 26; i++) disc(ctx, i * 26 - cam, ground + 3, 17, 7);
  ctx.fillStyle = "rgba(255,226,180,0.26)";
  ctx.fillRect(0, ground + 9, w, 13);
  // Flowers
  for (let i = Math.floor(cam / 47) - 1; i * 47 - cam < w + 47; i++) {
    const x = i * 47 - cam + hash(i, 1) * 30;
    const y = ground + 34 + hash(i, 2) * Math.max(38, h - ground - 46);
    ctx.fillStyle = ["#ffd3e0", "#ffe3ad", "#d6c2ff"][Math.floor(hash(i, 3) * 3)];
    for (let p = 0; p < 5; p++) disc(ctx, x + Math.cos((p / 5) * TAU) * 4, y + Math.sin((p / 5) * TAU) * 4, 2.9);
    ctx.fillStyle = "#e79a3c";
    disc(ctx, x, y, 2.3);
  }
}
