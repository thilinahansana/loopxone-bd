"use client";

import { useEffect, useRef } from "react";

/** Character cell that everything snaps to. */
const CELL = { w: 9, h: 16 };
/** A spark burns down through these as it dies. */
const BURN = [".", "'", ":", "+", "*", "#"];

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string };
type Rocket = { x: number; y: number; vy: number; targetY: number; color: string };

const COLORS = ["#f4e2bf", "#e3c99a", "#c6a16b", "#ffd98a", "#f3d3d1", "#b86f78"];

/**
 * Golden fireworks made of characters. Runs only while `active`, pauses when the tab
 * is hidden, uses fewer particles on small screens and renders nothing for
 * visitors who prefer reduced motion.
 */
export function Fireworks({ active, intensity = 1 }: { active: boolean; intensity?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const family = getComputedStyle(canvas).fontFamily;
    const small = window.innerWidth < 640;
    const perBurst = Math.round((small ? 45 : 80) * intensity);
    const rockets: Rocket[] = [];
    const particles: Particle[] = [];
    let frame = 0;
    let raf = 0;

    const launch = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      rockets.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: h + 10,
        vy: -(9 + Math.random() * 4),
        targetY: h * (0.15 + Math.random() * 0.3),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    };

    const burst = (r: Rocket) => {
      for (let i = 0; i < perBurst; i++) {
        const a = (Math.PI * 2 * i) / perBurst + Math.random() * 0.2;
        const s = 1.5 + Math.random() * 4.5;
        const max = 60 + Math.random() * 40;
        particles.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: max, max, color: Math.random() > 0.3 ? r.color : "#fffaf0" });
      }
    };

    const tick = () => {
      if (document.hidden) {
        raf = requestAnimationFrame(tick);
        return;
      }
      frame++;
      if (frame % Math.round(38 / intensity) === 0) launch();

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.font = `600 15px ${family}`;
      const stamp = (ch: string, x: number, y: number) => ctx.fillText(ch, Math.round(x / CELL.w) * CELL.w, Math.round(y / CELL.h) * CELL.h);

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.985;
        ctx.fillStyle = r.color;
        stamp("|", r.x, r.y);
        stamp(":", r.x, r.y + CELL.h);
        stamp(".", r.x, r.y + CELL.h * 2);
        if (r.y <= r.targetY || r.vy > -2) {
          burst(r);
          rockets.splice(i, 1);
        }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.05;
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.fillStyle = p.color;
        stamp(BURN[Math.min(BURN.length - 1, Math.floor((p.life / p.max) * BURN.length))], p.x, p.y);
      }
      raf = requestAnimationFrame(tick);
    };

    launch();
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active, intensity]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[5] h-full w-full font-sans" />;
}
