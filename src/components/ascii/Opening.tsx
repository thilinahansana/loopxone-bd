"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { hash, smooth, TAU } from "@/components/ascii/scenes/shared";

/** Remembered for the browser session, so the opening plays once per visit. */
const SEEN_KEY = "opening-seen";
const REPLAY_EVENT = "opening:replay";

/** Seconds at which each part begins. */
const AT = { name: 2.6, heart: 6, burst: 9.4, end: 11.4 };

const CAPTIONS = [
  { from: 0.5, to: 2.5, text: "Out of all the stars in the sky..." },
  { from: 3.7, to: 5.9, text: "...one shines the brightest." },
  { from: 7, to: 9.3, text: "Happy Birthday" },
];

const NIGHT = "#0f080c";
const GOLD = ["#8a6a3c", "#c6a16b", "#e3c99a", "#fff3dc"];
const REDS = ["#4a0d18", "#8a1622", "#c4262f", "#ee4a45", "#ff8f84", "#ffd6dc"];
const PINKS = ["#b54768", "#d4688a", "#e88ba6", "#f3aebf", "#f8cbd5"];
const STAR = [".", ".", "+", "*", "'"];
const SOLID = ".:/|YTVXWSCDEB";
const PETAL = "@o*~',";

type Particle = {
  x: number; y: number; vx: number; vy: number;
  /** Star position in space. */ sx: number; sy: number; sz: number;
  /** Place in the name, or null for particles that stay stars. */ name: [number, number] | null;
  /** Point on the heart's surface. */ hx: number; hy: number; hz: number; nx: number; ny: number; nz: number;
  seed: number;
};

/** Draws the words off screen and returns evenly spaced points inside the letters. */
function letterPoints(width: number, height: number, family: string, wanted: number): [number, number][] {
  const lines = width < 640 ? ["MY", "LOVE"] : ["MY LOVE"];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const size = Math.min((width * 0.88) / (Math.max(...lines.map((l) => l.length)) * 0.6), (height * 0.5) / lines.length);
  ctx.font = `700 ${size}px ${family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, i) => ctx.fillText(line, width / 2, height * 0.43 + (i - (lines.length - 1) / 2) * size * 0.92));
  const { data } = ctx.getImageData(0, 0, width, height);
  let ink = 0;
  for (let i = 3; i < data.length; i += 16) if (data[i] > 128) ink++;
  const step = Math.max(4, Math.sqrt((ink * 4) / wanted));
  const points: [number, number][] = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      if (data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 128) points.push([x, y]);
    }
  }
  return points;
}

function makeParticles(width: number, height: number, family: string): Particle[] {
  const count = width < 640 ? 1700 : 3400;
  const letters = letterPoints(width, height, family, count * 0.86);
  // A stride that visits every particle once, so letters fill evenly from everywhere.
  const place = new Map(letters.slice(0, count).map((p, i) => [(i * 1009) % count, p]));
  return Array.from({ length: count }, (_, i) => {
    // Sunflower spacing: an even surface with no clumps or gaps.
    const a = i * 2.39996 + hash(i, 1) * 0.05;
    const s = Math.sqrt((i + 0.5) / count) * 0.995;
    // Most of them cover the side that faces her.
    const side = i % 6 ? 1 : -1;
    const x = 16 * Math.sin(a) ** 3 * s;
    const y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s;
    const bulge = Math.sqrt(1 - s * s);
    const n = Math.hypot(x / 16, y / 16, bulge) || 1;
    return {
      x: width / 2, y: height / 2, vx: 0, vy: 0,
      sx: (hash(i, 3) - 0.5) * 2.4, sy: (hash(i, 4) - 0.5) * 2.4, sz: hash(i, 5),
      name: place.get(i) ?? null,
      hx: x / 16, hy: y / 16, hz: side * bulge * 0.48,
      nx: x / 16 / n, ny: y / 16 / n, nz: (side * bulge) / n,
      seed: hash(i, 6),
    };
  });
}

/** A point on a heart outline, `a` in radians, about one unit in size. */
const heartEdge = (a: number): [number, number] => [
  (16 * Math.sin(a) ** 3) / 16,
  -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16,
];

/** Runs the whole sequence on one canvas. Returns a function that stops it. */
function play(canvas: HTMLCanvasElement, onReveal: () => void, onDone: () => void): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    onDone();
    return () => undefined;
  }
  const family = getComputedStyle(canvas).fontFamily;
  let width = 0;
  let height = 0;
  let particles: Particle[] = [];
  const setup = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = makeParticles(width, height, family);
  };
  setup();
  // Phones report a new height whenever the address bar moves; only a new width matters.
  const resized = () => {
    if (window.innerWidth !== width) setup();
  };

  let pointer: { x: number; y: number } | null = null;
  const move = (e: PointerEvent) => {
    pointer = { x: e.clientX, y: e.clientY };
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("resize", resized);

  const STEP = 1 / 60;
  let raf = 0;
  let last = performance.now();
  let clock = 0;
  let owed = 0;
  let burst = false;
  let shade = new Float32Array(0);

  const advance = (t: number) => {
    if (shade.length !== particles.length) shade = new Float32Array(particles.length);
    const cx = width / 2;
    const cy = height * 0.43;
    const reach = Math.max(width, height) * 0.5;
    const size = Math.min(width * 0.36, height * 0.32);
    // Sways from side to side, so it always reads as a heart.
    const spin = Math.sin((t - AT.heart) * 1.7 - 1.1) * 0.62;
    const [cos, sin] = [Math.cos(spin), Math.sin(spin)];
    // Beats quicken as the moment comes closer.
    const b = (t - AT.heart) * (1 + Math.max(0, t - AT.heart - 1.6) * 0.35);
    const phase = b % 1;
    const beat = 1 + 0.13 * Math.exp(-(((phase - 0.12) / 0.06) ** 2)) + 0.08 * Math.exp(-(((phase - 0.34) / 0.07) ** 2));

    particles.forEach((p, i) => {
      if (t < AT.name || (!p.name && t < AT.heart)) {
        // Flying through the stars, faster at first
        const z = (((p.sz - t * (0.32 - Math.min(0.2, t * 0.05))) % 1) + 1) % 1;
        const depth = 0.06 + z;
        const tx = cx + ((p.sx * 0.35) / depth) * reach;
        const ty = cy + ((p.sy * 0.35) / depth) * reach;
        p.vx = Math.max(-14, Math.min(14, tx - p.x));
        p.vy = Math.max(-14, Math.min(14, ty - p.y));
        p.x = tx;
        p.y = ty;
        shade[i] = (1 - z) * (p.name || t < AT.name ? 1 : 0.55);
        return;
      }
      if (t >= AT.burst) {
        p.vx = p.vx * 0.985 - 0.012;
        p.vy = p.vy * 0.985 + 0.07;
        p.x += p.vx + Math.sin(t * 3 + p.seed * 20) * 0.7;
        p.y += p.vy;
        return;
      }
      let tx: number;
      let ty: number;
      let pull: number;
      if (t < AT.heart) {
        [tx, ty] = p.name!;
        pull = smooth((t - AT.name - p.seed * 0.7) / 1);
        // Spiral in rather than fly straight
        const swirl = (1 - pull) * 0.05;
        p.vx += (cy - p.y) * swirl * 0.12;
        p.vy += (p.x - cx) * swirl * 0.12;
        const sweep = ((t - AT.name - 1.3) / 1.5) * width * 1.3 - p.x;
        shade[i] = 0.45 + 0.55 * Math.exp(-((sweep / (width * 0.07)) ** 2)) + 0.1 * Math.sin(t * 5 + p.seed * 30);
      } else {
        const x = p.hx * cos + p.hz * sin;
        const z = -p.hx * sin + p.hz * cos;
        const nx = p.nx * cos + p.nz * sin;
        const nz = -p.nx * sin + p.nz * cos;
        const persp = 1 + z * 0.22;
        tx = cx + x * size * beat * persp;
        ty = cy - p.hy * size * beat * persp;
        // Holds on more tightly once in place, so the shape keeps up with its own movement.
        pull = smooth((t - AT.heart - p.seed * 0.5) / 0.9) * (1 + 5 * smooth((t - AT.heart - 1.1) / 0.6));
        shade[i] = nz < -0.1 ? -1 : Math.min(1, Math.max(0.1, nx * -0.45 + p.ny * 0.5 + nz * 0.72 + (beat - 1) * 1.6));
      }
      if (pointer) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 6400) {
          const push = (1 - d2 / 6400) * 1.8;
          const d = Math.sqrt(d2) || 1;
          p.vx += (dx / d) * push;
          p.vy += (dy / d) * push;
        }
      }
      p.vx = (p.vx + (tx - p.x) * 0.034 * pull) * 0.8;
      p.vy = (p.vy + (ty - p.y) * 0.034 * pull) * 0.8;
      p.x += p.vx;
      p.y += p.vy;
    });
  };

  const paint = (t: number) => {
    const cy = height * 0.43;
    if (t < AT.burst) {
      // Leaving a little of the last frame behind gives everything a light trail.
      ctx.fillStyle = "rgba(15,8,12,0.42)";
      ctx.fillRect(0, 0, width, height);
      if (t > AT.heart) {
        const glow = ctx.createRadialGradient(width / 2, cy, 0, width / 2, cy, Math.min(width, height) * 0.6);
        glow.addColorStop(0, `rgba(190,30,45,${0.1 * smooth((t - AT.heart) / 1.2)})`);
        glow.addColorStop(1, "rgba(190,30,45,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }
    } else {
      // The night opens through a growing heart.
      ctx.clearRect(0, 0, width, height);
      const k = (t - AT.burst) / (AT.end - AT.burst);
      const r = k ** 2.3 * Math.hypot(width, height) * 2.3;
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.moveTo(width / 2 + heartEdge(0)[0] * r, cy + heartEdge(0)[1] * r);
      for (let i = 0; i <= 90; i++) {
        const [hx, hy] = heartEdge((i / 90) * TAU);
        ctx.lineTo(width / 2 + hx * r, cy + hy * r);
      }
      ctx.closePath();
      ctx.fillStyle = NIGHT;
      ctx.fill("evenodd");
      ctx.font = `700 17px ${family}`;
      const around = Math.min(300, Math.floor((r * TAU) / 13));
      for (let i = 0; i < around; i++) {
        const a = (i / around) * TAU;
        const out = r + (hash(i, Math.floor(t * 14)) - 0.35) * 34;
        const [hx, hy] = heartEdge(a);
        ctx.fillStyle = PINKS[i % PINKS.length];
        ctx.fillText("@*o#%"[i % 5], width / 2 + hx * out, cy + hy * out);
      }
    }

    const small = width < 640;
    ctx.font = `700 ${(small ? 10 : 12) + (t > AT.heart + 0.8 && t < AT.burst ? 2 : 0)}px ${family}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const fade = t < AT.burst ? 1 : 1 - smooth((t - AT.burst - 1) / 0.95);
    let current = "";
    particles.forEach((p, i) => {
      if (p.x < -20 || p.y < -20 || p.x > width + 20 || p.y > height + 20) return;
      const s = shade[i];
      // The far side of the heart is hidden by the near side.
      if (s < 0 && t < AT.burst && t > AT.heart + 1) return;
      let color: string;
      let glyph: string;
      if (t >= AT.burst) {
        color = PINKS[Math.floor(p.seed * PINKS.length)];
        glyph = PETAL[Math.floor(p.seed * 90 + t * 5) % PETAL.length];
      } else if (t >= AT.heart + p.seed * 0.4) {
        color = REDS[Math.min(REDS.length - 1, Math.max(0, Math.floor(s * REDS.length)))];
        glyph = SOLID[Math.min(SOLID.length - 1, Math.max(0, Math.floor(s * SOLID.length)))];
      } else {
        color = GOLD[Math.min(GOLD.length - 1, Math.max(0, Math.floor(s * GOLD.length)))];
        glyph = t > AT.name + 0.6 && p.name ? "#%@&*"[Math.floor(p.seed * 5)] : STAR[Math.min(STAR.length - 1, Math.floor(p.seed * STAR.length))];
      }
      if (color !== current) {
        current = color;
        ctx.fillStyle = color;
      }
      ctx.globalAlpha = t >= AT.burst ? fade : 1;
      ctx.fillText(glyph, p.x, p.y);
    });
    ctx.globalAlpha = 1;
  };

  const loop = (now: number) => {
    // Never skip ahead after a slow frame or a hidden tab.
    owed = Math.min(owed + (now - last) / 1000, STEP * 4);
    last = now;
    while (owed >= STEP) {
      owed -= STEP;
      clock += STEP;
      if (!burst && clock >= AT.burst) {
        burst = true;
        const cx = width / 2;
        const cy = height * 0.43;
        for (const p of particles) {
          const a = Math.atan2(p.y - cy, p.x - cx) + (p.seed - 0.5) * 0.7;
          const force = (5 + ((p.seed * 97) % 1) * 17) * Math.min(1.25, Math.max(0.7, width / 1200));
          p.vx = Math.cos(a) * force;
          p.vy = Math.sin(a) * force - 2.5;
        }
        onReveal();
      }
      advance(clock);
    }
    paint(clock);
    if (clock >= AT.end) onDone();
    else raf = requestAnimationFrame(loop);
  };
  ctx.fillStyle = NIGHT;
  ctx.fillRect(0, 0, width, height);
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("resize", resized);
  };
}

/** Holds the page's own animations until the curtain opens (see curtain.ts). */
const hold = (on: boolean) => {
  if (on) document.documentElement.dataset.opening = "";
  else delete document.documentElement.dataset.opening;
};

/** Runs before the page is painted, so returning visitors never see a dark flash. */
const EARLY = `try{if(sessionStorage.getItem("${SEEN_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.openingSeen=""}catch(e){}`;

/**
 * The first thing she sees: stars rush past, gather into her name, become a
 * beating heart, and burst into petals that uncover the page. Plays once per
 * visit, can be skipped, and never plays for reduced motion.
 */
export function Opening() {
  const [run, setRun] = useState(0);
  const [open, setOpen] = useState(true);
  const [revealing, setRevealing] = useState(false);
  const [caption, setCaption] = useState(-1);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const finish = useCallback(() => {
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* private window: it will simply play again */
    }
    hold(false);
    setOpen(false);
  }, []);

  useLayoutEffect(() => {
    let seen = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      seen ||= Boolean(window.sessionStorage.getItem(SEEN_KEY));
    } catch {
      /* storage blocked */
    }
    if (seen) setOpen(false);
  }, []);

  useEffect(() => {
    const replay = () => {
      delete document.documentElement.dataset.openingSeen;
      window.scrollTo({ top: 0, behavior: "instant" });
      setRevealing(false);
      setCaption(-1);
      setRun((r) => r + 1);
      setOpen(true);
    };
    window.addEventListener(REPLAY_EVENT, replay);
    return () => window.removeEventListener(REPLAY_EVENT, replay);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!open || !canvas) return;
    hold(true);
    document.body.style.overflow = "hidden";
    let stop = () => undefined as void;
    let timers: number[] = [];
    let cancelled = false;
    const begin = () => {
      if (cancelled) return;
      timers = CAPTIONS.flatMap((c, i) => [
        window.setTimeout(() => setCaption(i), c.from * 1000),
        window.setTimeout(() => setCaption((now) => (now === i ? -1 : now)), c.to * 1000),
      ]);
      stop = play(
        canvas,
        () => {
          setRevealing(true);
          hold(false);
          document.body.style.overflow = "";
        },
        finish,
      );
    };
    // Letters are sampled from the font, so wait for it, but not for long.
    void Promise.race([document.fonts.load("700 40px " + getComputedStyle(canvas).fontFamily.split(",")[0]), new Promise((r) => window.setTimeout(r, 1200))]).then(begin, begin);
    const key = (e: KeyboardEvent) => e.key === "Escape" && finish();
    window.addEventListener("keydown", key);
    return () => {
      cancelled = true;
      stop();
      timers.forEach(window.clearTimeout);
      window.removeEventListener("keydown", key);
      document.body.style.overflow = "";
      hold(false);
    };
  }, [open, run, finish]);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: EARLY }} />
      <noscript>
        <style>{".opening{display:none}"}</style>
      </noscript>
      {open && (
        <div className={`opening fixed inset-0 z-[100] ${revealing ? "pointer-events-none" : "bg-[#0f080c]"}`}>
          <canvas key={run} ref={canvasRef} aria-hidden className="h-full w-full font-sans" />
          {!revealing && (
            <>
              <p aria-hidden className="absolute inset-x-6 bottom-[7%] min-h-10 text-center text-lg text-[#f4e9dc] sm:text-2xl">
                {caption >= 0 && (
                  <span key={caption} className="opening-line">
                    {CAPTIONS[caption].text}
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={finish}
                className="absolute right-4 bottom-5 inline-flex min-h-11 items-center border border-[#c6a16b]/40 px-4 text-xs font-semibold text-[#f4e9dc]/70 transition hover:text-[#f4e9dc]"
              >
                {"Skip >|"}
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}

/** Plays the opening again. */
export function ReplayOpening({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))} className={className}>
      {"|> Watch the opening again"}
    </button>
  );
}
