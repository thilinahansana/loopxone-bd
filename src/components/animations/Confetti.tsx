"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";

export type ConfettiHandle = { burst: (originX?: number, originY?: number) => void };

type Piece = { x: number; y: number; vx: number; vy: number; color: string; life: number; glyph: string };

const DEFAULT_COLORS = ["#c6a16b", "#a8834f", "#d48b94", "#b86f78", "#8a3a4b", "#e3c99a"];
const GLYPHS = ["*", "+", "o", "<3", "%", "~", "/", "\\", "#", "."];
/** Pieces snap to character cells of this size. */
const CELL = { w: 10, h: 18 };

/**
 * Confetti made of characters (no dependency). Call `burst()` from a ref.
 * Does nothing when the visitor prefers reduced motion.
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
        p.vy += 0.16;
        p.vx *= 0.99;
        p.vy *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.font = `600 16px ${getComputedStyle(canvas).fontFamily}`;
        ctx.globalAlpha = p.life > 40 ? 1 : p.life > 20 ? 0.6 : 0.3;
        ctx.fillStyle = p.color;
        ctx.fillText(p.glyph, Math.round(p.x / CELL.w) * CELL.w, Math.round(p.y / CELL.h) * CELL.h);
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
          const speed = 4 + Math.random() * 9;
          pieces.current.push({
            x: ox,
            y: oy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 140 + Math.random() * 80,
            glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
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
        className="pointer-events-none fixed inset-0 z-[60] h-full w-full font-sans"
      />
    );
  },
);
