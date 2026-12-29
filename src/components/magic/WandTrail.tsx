"use client";

import { useEffect, useRef } from "react";
import { AMBER, glint, glow, MOON, rune, TAU, VIOLET } from "@/components/magic/draw";

type Spark = { x: number; y: number; vx: number; vy: number; born: number; life: number; size: number; color: string };
type Cast = { x: number; y: number; born: number; color: string; seed: number };

const COLORS = [AMBER, VIOLET, MOON];

/** The pointer is a wand: it sheds sparks as it moves, and a click draws a small charm. */
export function WandTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let sparks: Spark[] = [];
    let casts: Cast[] = [];
    let raf = 0;
    let lastX = 0;
    let lastY = 0;

    const spark = (x: number, y: number, force: number, color: string) => {
      const a = Math.random() * TAU;
      sparks.push({ x, y, vx: Math.cos(a) * force * Math.random(), vy: Math.sin(a) * force * Math.random(), born: performance.now(), life: 500 + Math.random() * 700, size: 1.5 + Math.random() * 3, color });
    };
    const frame = (now: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      sparks = sparks.filter((s) => now - s.born < s.life).slice(-160);
      casts = casts.filter((c) => now - c.born < 1300);
      for (const s of sparks) {
        const k = (now - s.born) / s.life;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy = s.vy * 0.96 + 0.025;
        glow(ctx, s.x, s.y, s.size * 4, s.color, (1 - k) * 0.7);
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = "#fff6df";
        glint(ctx, s.x, s.y, s.size * (1 - k * 0.6), k * 3);
        ctx.globalAlpha = 1;
      }
      for (const c of casts) {
        const k = Math.max(0, now - c.born) / 1300;
        const open = 1 - (1 - Math.min(1, k / 0.45)) ** 3;
        const fade = Math.min(1, (1 - k) * 2);
        glow(ctx, c.x, c.y, 80 * open, c.color, fade * 0.5);
        ctx.globalAlpha = fade;
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 40 * open, -1.57, -1.57 + TAU * open);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU + k * 1.6;
          rune(ctx, c.x + Math.cos(a) * 30 * open, c.y + Math.sin(a) * 30 * open, 4.5 * open, a + 1.57, c.seed + i);
        }
        ctx.globalAlpha = 1;
      }
      raf = sparks.length || casts.length ? requestAnimationFrame(frame) : 0;
    };
    // The game marks its picture with data-no-wand, so taps there stay clear.
    const resting = (e: PointerEvent) => e.target instanceof Element && e.target.closest("[data-no-wand]") !== null;
    const wake = () => {
      raf ||= requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      if (reduce.matches || e.pointerType === "touch" || resting(e)) return;
      if (Math.hypot(e.clientX - lastX, e.clientY - lastY) < 9) return;
      lastX = e.clientX;
      lastY = e.clientY;
      spark(lastX, lastY, 0.9, COLORS[Math.random() < 0.7 ? 0 : 1]);
      wake();
    };
    const down = (e: PointerEvent) => {
      if (reduce.matches || resting(e)) return;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      casts = [...casts.slice(-4), { x: e.clientX, y: e.clientY, born: performance.now(), color, seed: Math.floor(Math.random() * 500) }];
      for (let i = 0; i < 20; i++) spark(e.clientX, e.clientY, 5, color);
      wake();
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[95] h-full w-full" />;
}
