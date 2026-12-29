"use client";

import { MagicCanvas, type Paint } from "@/components/magic/MagicCanvas";
import { glint, glow, hash, PALE, smooth } from "@/components/magic/draw";

/** Night over the lake: mist, stars that join into constellations near the pointer, and falling stars. */
const sky: Paint = (ctx, { w, h, t, pointer }) => {
  const mist = [["#2f6d7d", 0.2, 0.2], ["#5d3c91", 0.85, 0.45], ["#28566f", 0.45, 0.95]] as const;
  mist.forEach(([color, x, y], i) => {
    glow(ctx, w * (x + Math.sin(t * 0.05 + i * 2) * 0.12), h * (y + Math.cos(t * 0.06 + i) * 0.1), Math.max(w, h) * 0.55, color, 0.38);
  });
  const count = Math.min(170, Math.round((w * h) / 8500));
  const near: [number, number][] = [];
  ctx.fillStyle = PALE;
  for (let i = 0; i < count; i++) {
    const depth = hash(i, 4);
    const x = (((hash(i, 1) * w + t * (0.6 + depth * 1.8)) % w) + w) % w;
    const y = hash(i, 2) * h;
    const beat = 0.5 + 0.5 * Math.sin(t * (0.5 + hash(i, 5) * 1.2) + i * 9);
    ctx.globalAlpha = 0.14 + beat * 0.6;
    glint(ctx, x, y, 1 + depth * 2.6 * (0.6 + beat * 0.6));
    if (pointer && Math.hypot(x - pointer.x, y - pointer.y) < 170) near.push([x, y]);
  }
  if (pointer) {
    ctx.strokeStyle = "#cdb8ff";
    ctx.lineWidth = 0.9;
    near.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < near.length; i++) {
      const [x, y] = near[i];
      const reach = 1 - Math.hypot(x - pointer.x, y - pointer.y) / 170;
      ctx.globalAlpha = reach * 0.8;
      glow(ctx, x, y, 13, PALE, 0.8);
      if (!i) continue;
      ctx.beginPath();
      ctx.moveTo(...near[i - 1]);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
  const round = Math.floor(t / 8);
  const k = (t % 8) / 1.2;
  if (k < 1) {
    const x = w * (0.2 + hash(round, 31) * 0.7) - k * w * 0.3;
    const y = h * hash(round, 32) * 0.4 + k * h * 0.22;
    const tail = ctx.createLinearGradient(x, y, x + 130, y - 62);
    tail.addColorStop(0, "#fff6df");
    tail.addColorStop(1, "rgba(255,246,223,0)");
    ctx.globalAlpha = Math.sin(smooth(k) * Math.PI);
    ctx.strokeStyle = tail;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 130, y - 62);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
};

export function EnchantedSky({ className = "" }: { className?: string }) {
  return <MagicCanvas paint={sky} fps={30} className={`pointer-events-none h-full w-full ${className}`} />;
}
