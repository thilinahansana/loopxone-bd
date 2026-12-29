"use client";

import { useEffect, useRef } from "react";
import { glint, glow } from "@/components/magic/draw";

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string };
type Rocket = { x: number; y: number; vy: number; targetY: number; color: string };

const COLORS = ["#f6d399", "#ffc46b", "#b48bea", "#a9dcd6", "#f2a3c4", "#72b4da"];

/**
 * Charms thrown into the sky that open as rings, stars and flowers. Runs only while `active`, pauses when the tab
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
      const shape = Math.floor(Math.random() * 3);
      const petals = 4 + Math.floor(Math.random() * 4);
      for (let i = 0; i < perBurst; i++) {
        const a = (Math.PI * 2 * i) / perBurst;
        // A ring, a star or a many-petalled flower
        const s = shape === 0 ? (i % 3 ? 5 : 2.6) : shape === 1 ? 2 + 4 * Math.abs(Math.cos((a * petals) / 2)) ** 3 : 3 + 2.6 * Math.cos(a * petals);
        const max = 80 + Math.random() * 45;
        particles.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: max, max, color: Math.random() > 0.25 ? r.color : "#fffaf0" });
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
      ctx.globalCompositeOperation = "lighter";

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.985;
        for (let j = 0; j < 7; j++) glow(ctx, r.x + Math.sin((r.y + j * 9) * 0.05) * 5, r.y + j * 9, 13 - j * 1.5, r.color, 1 - j / 7);
        if (r.y <= r.targetY || r.vy > -2) {
          burst(r);
          rockets.splice(i, 1);
        }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.022;
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        const k = p.life / p.max;
        glow(ctx, p.x, p.y, 11 * k + 3, p.color, k);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = k;
        glint(ctx, p.x, p.y, 4.5 * k + 1, p.life * 0.06);
        ctx.globalAlpha = 1;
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

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[5] h-full w-full" />;
}
