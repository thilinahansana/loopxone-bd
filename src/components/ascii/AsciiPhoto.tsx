"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CELL_ASPECT } from "@/components/ascii/AsciiCanvas";

const RAMP = " .,:;+=xo%#@";
const COLS = 58;

/**
 * A photo that first appears as characters, then develops into the real
 * picture, cell by cell. The photo itself is always what remains; if the
 * pixels can't be read (or motion is reduced) it is simply shown.
 */
export function AsciiPhoto({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const started = useRef(false);
  const [done, setDone] = useState(false);
  // CORS mode lets the canvas read pixels from storage. Fall back to a plain load if refused.
  const [cors, setCors] = useState(true);

  const develop = useCallback(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (started.current || !img?.complete || !img.naturalWidth || !canvas) return;
    started.current = true;
    const ctx = canvas.getContext("2d");
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!ctx || !width || !height || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setDone(true);

    const cw = width / COLS;
    const rows = Math.ceil(height / (cw / CELL_ASPECT));
    const ch = height / rows;
    let pixels: Uint8ClampedArray;
    try {
      const small = document.createElement("canvas");
      small.width = COLS;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true })!;
      // Same crop as object-fit: cover.
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const sw = width / scale;
      const sh = height / scale;
      sctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, COLS, rows);
      pixels = sctx.getImageData(0, 0, COLS, rows).data;
    } catch {
      return setDone(true);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `700 ${ch * 0.95}px ${getComputedStyle(canvas).fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#1d0c12";
    ctx.fillRect(0, 0, width, height);

    const order = Array.from({ length: COLS * rows }, (_, i) => i);
    const draw = (i: number) => {
      const [r, g, b] = [pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2]];
      const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
      ctx.fillStyle = `rgb(${Math.min(255, r * 1.15 + 25)},${Math.min(255, g * 1.1 + 18)},${Math.min(255, b * 1.1 + 18)})`;
      ctx.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(light * RAMP.length))], ((i % COLS) + 0.5) * cw, (Math.floor(i / COLS) + 0.5) * ch);
    };

    // Print top to bottom, hold, then dissolve in a scattered order.
    const scattered = [...order].sort((a, b) => ((a * 7919) % 104729) - ((b * 7919) % 104729));
    const start = performance.now();
    let printed = 0;
    let cleared = 0;
    const tick = (now: number) => {
      if (!canvas.isConnected) return;
      const t = (now - start) / 1000;
      const p = Math.min(order.length, Math.floor((t / 0.9) * order.length));
      while (printed < p) draw(order[printed++]);
      const c = Math.min(order.length, Math.floor(((t - 1.9) / 1.3) * order.length));
      while (cleared < c) {
        const i = scattered[cleared++];
        ctx.clearRect((i % COLS) * cw - 0.5, Math.floor(i / COLS) * ch - 0.5, cw + 1, ch + 1);
      }
      if (cleared >= order.length) setDone(true);
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || done) return;
    let inView = false;
    const tryStart = () => {
      if (inView) develop();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        tryStart();
      },
      { threshold: 0.35 },
    );
    observer.observe(img);
    img.addEventListener("load", tryStart);
    return () => {
      observer.disconnect();
      img.removeEventListener("load", tryStart);
    };
  }, [develop, done, cors]);

  return (
    <span className={`relative block overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated media */}
      <img
        key={cors ? "cors" : "plain"}
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        crossOrigin={cors ? "anonymous" : undefined}
        onError={() => cors && setCors(false)}
        className="size-full object-cover"
      />
      {!done && <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full font-sans" />}
    </span>
  );
}
