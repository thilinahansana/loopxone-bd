"use client";

import { useEffect, useRef } from "react";
import { isCovered } from "@/components/magic/curtain";

export type Frame = {
  w: number;
  h: number;
  /** Seconds since the scene was uncovered. */
  t: number;
  /** Pointer in pixels from the top left, gently trailing the real one, or null. */
  pointer: { x: number; y: number } | null;
};
export type Paint = (ctx: CanvasRenderingContext2D, frame: Frame) => void;

/**
 * Runs one painted scene. It waits behind the opening and page transitions,
 * stops off screen and in background tabs, and shows a single finished picture
 * when the visitor prefers reduced motion.
 */
export function MagicCanvas({
  paint,
  className = "",
  fps = 45,
  stillAt = 12,
  running = true,
}: {
  paint: Paint;
  className?: string;
  fps?: number;
  /** Second shown as a still picture for reduced motion. */
  stillAt?: number;
  /** Set to false to freeze on the current moment. */
  running?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const paintRef = useRef(paint);
  const runningRef = useRef(running);
  const repaint = useRef<() => void>(() => undefined);

  useEffect(() => {
    paintRef.current = paint;
    runningRef.current = running;
    repaint.current();
  }, [paint, running]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0;
    let h = 0;
    let clock = 0;
    let last = 0;
    let raf = 0;
    let visible = true;
    let target: Frame["pointer"] = null;
    let pointer: Frame["pointer"] = null;

    const draw = () => {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      paintRef.current(ctx, { w, h, t: reduce.matches ? stillAt : clock, pointer: reduce.matches ? null : pointer });
      ctx.restore();
    };
    repaint.current = draw;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (isCovered()) {
        last = now;
        return;
      }
      if (now - last < 1000 / fps - 3) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!runningRef.current) return;
      clock += dt;
      if (target) {
        const ease = 1 - Math.exp(-dt * 7);
        pointer = pointer ? { x: pointer.x + (target.x - pointer.x) * ease, y: pointer.y + (target.y - pointer.y) * ease } : { ...target };
      }
      draw();
    };

    const sync = () => {
      cancelAnimationFrame(raf);
      if (reduce.matches) draw();
      else if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target = { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    onScreen.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      repaint.current = () => undefined;
      size.disconnect();
      onScreen.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
      window.removeEventListener("pointermove", move);
    };
  }, [fps, stillAt]);

  return <canvas ref={ref} aria-hidden className={`block ${className}`} />;
}
