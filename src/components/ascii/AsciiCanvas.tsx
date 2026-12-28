"use client";

import { useEffect, useRef } from "react";
import { isCovered } from "@/components/ascii/curtain";

/** One frame's worth of character cells. Scenes only ever write characters into this. */
export type Grid = {
  cols: number;
  rows: number;
  /** True when drawing a single image for reduced motion: scenes should show their final state. */
  still: boolean;
  /** Puts one character in a cell (out-of-range cells are ignored). */
  put: (x: number, y: number, ch: string, color: string) => void;
  /** Paints the cell behind a character. */
  back: (x: number, y: number, color: string) => void;
  /** Writes a string left to right. */
  text: (x: number, y: number, str: string, color: string) => void;
};

/** Pointer position in cells, or null when it is not over the page. */
export type Pointer = { x: number; y: number } | null;

/** Draws the frame at `t` seconds. */
export type Scene = (g: Grid, t: number, pointer: Pointer) => void;

/** Width of a character cell relative to its height, for every ASCII drawing. */
export const CELL_ASPECT = 0.56;

type Props = {
  scene: Scene;
  className?: string;
  fps?: number;
  /** Second shown as a still image when the visitor prefers reduced motion. */
  stillAt?: number;
  /** Character size relative to its cell. Above 1 the characters touch and read as solid. */
  density?: number;
  /**
   * Characters behave like dust: they fly in to form the drawing, scatter from
   * the pointer, and flow back. Turn off for backgrounds.
   */
  living?: boolean;
  /** Set to false to freeze on the current frame. */
  running?: boolean;
} & (
  | { /** Fixed grid, scaled to the element's width. */ cols: number; rows: number; cell?: never }
  | { /** Fill the element with cells of this pixel height. */ cell: number; cols?: never; rows?: never }
);

/** Repeatable random value (0-1) for a cell. */
const random = (n: number) => {
  const v = Math.sin(n * 91.7) * 43758.5453;
  return v - Math.floor(v);
};
const DUST = ["*", "+", ".", "'"];
/** How far from the pointer characters are pushed, in pixels. */
const REACH = 74;

/**
 * Renders a character grid to a canvas. Each cell is positioned exactly, so the
 * art never drifts whatever font loads. Animation stops when the canvas is off
 * screen, the tab is hidden, or the visitor prefers reduced motion.
 */
export function AsciiCanvas({ scene, className = "", fps = 18, stillAt = 4, running = true, density = 0.92, living = true, cols, rows, cell }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef(scene);
  const runningRef = useRef(running);
  const repaint = useRef<() => void>(() => undefined);

  useEffect(() => {
    sceneRef.current = scene;
    runningRef.current = running;
    repaint.current();
  }, [scene, running]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const family = getComputedStyle(canvas).fontFamily;
    let gridCols = 0;
    let gridRows = 0;
    let cw = 0;
    let chh = 0;
    let chars: string[] = [];
    let colors: string[] = [];
    let backs: (string | undefined)[] = [];
    let visible = true;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let lastFrame = 0;
    // Each character's distance from its cell, and its speed (pixels)
    let ox = new Float32Array(0);
    let oy = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let wait = new Float32Array(0);
    let age = 0;
    let born = false;
    let moving = false;
    let stirred = 0;
    let pointer: Pointer = null;

    const grid: Grid = {
      get still() {
        return reduce.matches;
      },
      get cols() {
        return gridCols;
      },
      get rows() {
        return gridRows;
      },
      put(x, y, ch, color) {
        const cx = Math.round(x);
        const cy = Math.round(y);
        if (cx < 0 || cy < 0 || cx >= gridCols || cy >= gridRows) return;
        chars[cy * gridCols + cx] = ch;
        colors[cy * gridCols + cx] = color;
      },
      back(x, y, color) {
        const cx = Math.round(x);
        const cy = Math.round(y);
        if (cx >= 0 && cy >= 0 && cx < gridCols && cy < gridRows) backs[cy * gridCols + cx] = color;
      },
      text(x, y, str, color) {
        for (let i = 0; i < str.length; i++) grid.put(x + i, y, str[i], color);
      },
    };

    /** Scatters every character around the drawing, ready to swirl into place. */
    const scatter = () => {
      const w = gridCols * cw;
      const h = gridRows * chh;
      const far = Math.hypot(w, h) / 2;
      for (let i = 0; i < ox.length; i++) {
        const dx = ((i % gridCols) + 0.5) * cw - w / 2;
        const dy = (Math.floor(i / gridCols) + 0.5) * chh - h / 2;
        const turn = Math.atan2(dy, dx) + 1.5 + random(i) * 1.6;
        const out = (0.35 + random(i + 0.5) * 0.9) * far;
        ox[i] = Math.cos(turn) * out - dx;
        oy[i] = Math.sin(turn) * out - dy;
        vx[i] = vy[i] = 0;
        wait[i] = random(i + 0.25) * 0.5 + (Math.hypot(dx, dy) / far) * 0.45;
      }
      age = 0;
      moving = true;
    };

    /** One 60th of a second of drifting, pulling and pushing. */
    const move60 = (push: number) => {
      age += 1 / 60;
      moving = false;
      const px = pointer ? pointer.x * cw : 0;
      const py = pointer ? pointer.y * chh : 0;
      for (let i = 0; i < ox.length; i++) {
        if (chars[i] === " " && ox[i] === 0 && oy[i] === 0) continue;
        if (push > 0.02) {
          const dx = ((i % gridCols) + 0.5) * cw + ox[i] - px;
          const dy = (Math.floor(i / gridCols) + 0.5) * chh + oy[i] - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < REACH * REACH) {
            const d = Math.sqrt(d2) || 1;
            const force = (1 - d / REACH) * 3.4 * push;
            vx[i] += (dx / d) * force;
            vy[i] += (dy / d) * force;
          }
        }
        if (ox[i] === 0 && oy[i] === 0 && vx[i] === 0 && vy[i] === 0) continue;
        const pull = Math.min(1, Math.max(0, (age - wait[i]) / 0.5));
        vx[i] = (vx[i] - ox[i] * 0.05 * pull) * 0.81;
        vy[i] = (vy[i] - oy[i] * 0.05 * pull) * 0.81;
        ox[i] += vx[i];
        oy[i] += vy[i];
        if (Math.abs(ox[i]) + Math.abs(oy[i]) < 0.5 && Math.abs(vx[i]) + Math.abs(vy[i]) < 0.1) ox[i] = oy[i] = vx[i] = vy[i] = 0;
        else moving = true;
      }
    };

    const compute = (t: number) => {
      if (!gridCols || !gridRows) return;
      chars = new Array<string>(gridCols * gridRows).fill(" ");
      colors = new Array<string>(gridCols * gridRows).fill("");
      backs = [];
      sceneRef.current(grid, t, pointer);
    };

    const draw = () => {
      ctx.clearRect(0, 0, gridCols * cw, gridRows * chh);
      // Slightly oversized so neighbouring cells leave no hairline between them.
      backs.forEach((color, i) => {
        if (!color || Math.abs(ox[i]) + Math.abs(oy[i]) > 3) return;
        ctx.fillStyle = color;
        ctx.fillRect((i % gridCols) * cw, Math.floor(i / gridCols) * chh, cw + 0.6, chh + 0.6);
      });
      let current = "";
      for (let i = 0; i < chars.length; i++) {
        if (chars[i] === " ") continue;
        if (colors[i] !== current) {
          current = colors[i];
          ctx.fillStyle = current;
        }
        const away = Math.abs(ox[i]) + Math.abs(oy[i]);
        ctx.fillText(away > 46 ? DUST[i % DUST.length] : chars[i], ((i % gridCols) + 0.5) * cw + ox[i], (Math.floor(i / gridCols) + 0.5) * chh + oy[i]);
      }
    };

    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cell) {
        chh = cell;
        cw = cell * CELL_ASPECT;
        gridCols = Math.ceil(width / cw);
        gridRows = Math.ceil(height / chh);
      } else {
        gridCols = cols!;
        gridRows = rows!;
        cw = width / gridCols;
        chh = height / gridRows;
      }
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `600 ${chh * density}px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const count = gridCols * gridRows;
      if (ox.length !== count) {
        [ox, oy, vx, vy, wait] = [0, 0, 0, 0, 0].map(() => new Float32Array(count));
        moving = false;
      }
      repaint.current();
    };
    repaint.current = () => {
      // Nothing to show until the characters have been set flying.
      if (living && !born && !reduce.matches) return;
      compute(reduce.matches ? stillAt : clock);
      draw();
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const steps = Math.min(3, Math.max(1, Math.round((now - lastFrame) / (1000 / 60))));
      lastFrame = now;
      // Wait behind the opening and page transitions, and begin as we are uncovered.
      if (isCovered()) return;
      let dirty = false;
      if (living && !born) {
        scatter();
        compute(clock);
      }
      born = true;
      if (now - last >= 1000 / fps - 2) {
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        if (runningRef.current) {
          clock += dt;
          compute(clock);
          dirty = true;
        }
      }
      // The push fades once the pointer rests, so the drawing heals under it.
      const push = living && pointer ? Math.exp(-(now - stirred) / 380) : 0;
      if (moving || push > 0.02) {
        for (let i = 0; i < steps; i++) move60(push);
        dirty = true;
      }
      if (dirty) draw();
    };

    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (reduce.matches) repaint.current();
      else if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer = cw ? { x: (e.clientX - r.left) / cw, y: (e.clientY - r.top) / chh } : null;
      const near = e.clientX > r.left - REACH && e.clientX < r.right + REACH && e.clientY > r.top - REACH && e.clientY < r.bottom + REACH;
      if (near) stirred = performance.now();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    onScreen.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    window.addEventListener("pointermove", move, { passive: true });
    // Repaint once the monospace font has arrived.
    void document.fonts?.ready.then(resize);
    resize();
    sync();

    return () => {
      cancelAnimationFrame(raf);
      repaint.current = () => undefined;
      observer.disconnect();
      onScreen.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
      window.removeEventListener("pointermove", move);
    };
  }, [cols, rows, cell, fps, stillAt, density, living]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`block font-sans ${className}`}
      style={cols && rows ? { width: "100%", aspectRatio: `${cols * CELL_ASPECT} / ${rows}` } : undefined}
    />
  );
}
