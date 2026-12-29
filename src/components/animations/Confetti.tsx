"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import { glint, glow } from "@/components/magic/draw";

export type ConfettiHandle = { burst: (originX?: number, originY?: number) => void };

type Piece = { x: number; y: number; vx: number; vy: number; color: string; life: number; size: number; spin: number };

const DEFAULT_COLORS = ["#ffc46b", "#f6d399", "#b48bea", "#a9dcd6", "#f2a3c4"];

/**
 * A burst of spell-light: glowing stars that hang in the air, swirl and fade.
 * Call `burst()` from a ref. Does nothing for reduced motion.
 */
export const Confetti = forwardRef<ConfettiHandle, { colors?: string[]; autoBurst?: boolean }>(
  function Confetti({ colors = DEFAULT_COLORS, autoBurst = false }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const pieces = useRef<Piece[]>([]);
    const frame = useRef<number | null>(null);

    const loop = useCallback(() => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const dpr = window.devicePixelRatio || 1;

      pieces.current = pieces.current.filter((p) => p.life > 0 && p.y < canvas.height / dpr + 40);
      for (const p of pieces.current) {
        // Slows quickly, then drifts on a slow curl instead of dropping.
        p.vx = p.vx * 0.955 + Math.sin(p.life * 0.05 + p.spin) * 0.06;
        p.vy = p.vy * 0.955 + 0.035;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        const fade = Math.min(1, p.life / 60);
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        glow(ctx, p.x, p.y, p.size * 3, p.color, fade * 0.65);
        ctx.globalAlpha = fade * (0.6 + 0.4 * Math.sin(p.life * 0.3 + p.spin));
        ctx.fillStyle = p.color;
        glint(ctx, p.x, p.y, p.size, p.life * 0.03 + p.spin);
        ctx.restore();
      }

      frame.current = pieces.current.length > 0 ? requestAnimationFrame(loop) : null;
    }, []);

    const burst = useCallback(
      (originX?: number, originY?: number) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const ox = originX ?? w / 2;
        const oy = originY ?? h * 0.45;
        const amount = w < 640 ? 90 : 160;
        for (let i = 0; i < amount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 4 + Math.random() * 17;
          pieces.current.push({
            x: ox,
            y: oy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 3,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 140 + Math.random() * 80,
            size: 3 + Math.random() * 8,
            spin: Math.random() * 6,
          });
        }
        if (frame.current === null) frame.current = requestAnimationFrame(loop);
      },
      [colors, loop],
    );

    useImperativeHandle(ref, () => ({ burst }), [burst]);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const resize = () => {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
      };
      resize();
      window.addEventListener("resize", resize);
      let timer: number | undefined;
      if (autoBurst) timer = window.setTimeout(() => burst(), 600);
      return () => {
        window.removeEventListener("resize", resize);
        if (timer) window.clearTimeout(timer);
        if (frame.current !== null) cancelAnimationFrame(frame.current);
      };
    }, [autoBurst, burst]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
      />
    );
  },
);
