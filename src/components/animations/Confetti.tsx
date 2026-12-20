"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";

export type ConfettiHandle = { burst: (originX?: number, originY?: number) => void };

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  color: string;
  life: number;
  shape: "rect" | "circle" | "heart";
};

const DEFAULT_COLORS = ["#c6a16b", "#e3c99a", "#f3d3d1", "#e2a9a8", "#6b2737", "#fbf6ef", "#b86f78"];

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.6);
  ctx.bezierCurveTo(-s * 1.2, -s * 0.2, -s * 0.5, -s * 1.1, 0, -s * 0.4);
  ctx.bezierCurveTo(s * 0.5, -s * 1.1, s * 1.2, -s * 0.2, 0, s * 0.6);
  ctx.fill();
}

/**
 * Lightweight canvas confetti (no dependency). Call `burst()` from a ref.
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
        p.rot += p.vr;
        p.life -= 1;
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, p.life / 40);
        ctx.fillStyle = p.color;
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "heart") {
          drawHeart(ctx, p.w * 1.6);
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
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
        const shapes: Piece["shape"][] = ["rect", "rect", "circle", "heart"];
        for (let i = 0; i < amount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 4 + Math.random() * 9;
          pieces.current.push({
            x: ox,
            y: oy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 6,
            rot: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 0.3,
            w: 6 + Math.random() * 6,
            h: 4 + Math.random() * 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 140 + Math.random() * 80,
            shape: shapes[Math.floor(Math.random() * shapes.length)],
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
