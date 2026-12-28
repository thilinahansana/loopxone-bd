"use client";

import { useEffect, useRef } from "react";

const CELL = { w: 9, h: 15 };
const COLORS = ["#e0364a", "#d8949b", "#c6a16b", "#b0586a"];
const LIFE = 1500;

/** A small flower opens wherever the visitor clicks or taps, then lets its petals go. */
export function ClickBlooms() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const family = getComputedStyle(canvas).fontFamily;
    let blooms: { x: number; y: number; born: number; color: string; petals: number }[] = [];
    let raf = 0;

    const frame = (now: number) => {
      blooms = blooms.filter((b) => now - b.born < LIFE);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.font = `700 15px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const b of blooms) {
        const k = (now - b.born) / LIFE;
        const open = 1 - (1 - Math.min(1, k / 0.35)) ** 3;
        const gone = Math.max(0, (k - 0.5) / 0.5);
        ctx.globalAlpha = 1 - gone;
        for (let gy = -4; gy <= 4; gy++) {
          for (let gx = -7; gx <= 7; gx++) {
            const px = gx * CELL.w;
            const py = gy * CELL.h;
            const r = Math.hypot(px, py);
            const a = Math.atan2(py, px);
            const edge = 44 * open * (1 + 0.35 * Math.cos(a * b.petals));
            if (r > edge) continue;
            const drift = 1 + gone * 1.6;
            ctx.fillStyle = r < 11 ? "#ffd27a" : b.color;
            ctx.fillText(r < 11 ? "@" : r > edge * 0.7 ? "*" : "o", b.x + px * drift, b.y + py * drift + gone * gone * 60);
          }
        }
      }
      raf = blooms.length ? requestAnimationFrame(frame) : 0;
    };

    const down = (e: PointerEvent) => {
      if (reduce.matches) return;
      blooms.push({
        x: e.clientX,
        y: e.clientY,
        born: performance.now(),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        petals: 5 + Math.floor(Math.random() * 3),
      });
      blooms = blooms.slice(-6);
      raf ||= requestAnimationFrame(frame);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", down, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", down);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[95] h-full w-full font-sans" />;
}
