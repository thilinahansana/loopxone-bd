"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AMBER, clamp, glint, glow, hash, PALE, rune, smooth, TAU, VIOLET } from "@/components/magic/draw";
import { SkipForward, Sparkles } from "@/components/ui/icons";
import { site } from "@/data/site";

/** Remembered for the browser session, so the opening plays once per visit. */
const SEEN_KEY = "opening-seen";
const REPLAY_EVENT = "opening:replay";

/** Seconds at which each part begins. */
const AT = { write: 1.5, written: 4.3, seal: 4.1, burst: 7.6, end: 9.5 };

const CAPTIONS = [
  { from: 0.4, to: 2.9, text: "Some places appear only by lantern light\u2026" },
  { from: 3.3, to: 5.6, text: "\u2026and this one was made for you." },
  { from: 5.9, to: 7.5, text: "Happy Birthday" },
];

const NIGHT = "#070e17";

type Ember = { x: number; y: number; vx: number; vy: number; born: number; life: number; size: number; color: string };

/** Runs the whole sequence on one canvas. Returns a function that stops it. */
function play(canvas: HTMLCanvasElement, onCaption: (index: number) => void, onReveal: () => void, onDone: () => void): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    onDone();
    return () => undefined;
  }
  const family = getComputedStyle(canvas).fontFamily;
  const name = site.herName;
  let w = 0;
  let h = 0;
  let size = 0;
  let nameWidth = 0;
  const setup = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `400 100px ${family}`;
    size = Math.min(170, (100 * w * 0.74) / ctx.measureText(name).width);
    ctx.font = `400 ${size}px ${family}`;
    nameWidth = ctx.measureText(name).width;
  };
  setup();
  // Phones report a new height whenever the address bar moves; only a new width matters.
  const resized = () => {
    if (window.innerWidth !== w) setup();
  };
  window.addEventListener("resize", resized);

  let embers: Ember[] = [];
  let raf = 0;
  let last = performance.now();
  let t = 0;
  let burst = false;
  let caption = -1;
  const ember = (x: number, y: number, force: number, life: number) => {
    const a = Math.random() * TAU;
    const v = force * (0.2 + Math.random());
    embers.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, born: t, life: life * (0.5 + Math.random() * 0.8), size: 3 + Math.random() * 9, color: [AMBER, PALE, VIOLET][Math.floor(Math.random() * 3)] });
  };

  const loop = (now: number) => {
    // Never skip ahead after a slow frame or a hidden tab.
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;
    // Captions follow the drawing's own clock, so they keep pace on slow devices.
    const line = CAPTIONS.findIndex((c) => t >= c.from && t < c.to);
    if (line !== caption) onCaption((caption = line));
    const cx = w / 2;
    const cy = h * 0.43;
    const R = Math.min(w * 0.44, h * 0.34);
    const left = cx - nameWidth / 2;
    ctx.clearRect(0, 0, w, h);

    // Night, with a doorway that opens in it at the end
    const k = clamp((t - AT.burst) / (AT.end - AT.burst));
    const hole = k ** 2.2 * Math.hypot(w, h);
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    if (hole > 0) ctx.arc(cx, cy, hole, 0, TAU, true);
    ctx.fillStyle = NIGHT;
    ctx.fill("evenodd");

    if (!burst) {
      const wake = smooth(t / 2);
      glow(ctx, w * 0.25, h * 0.3, h * 0.8, "#2f6d7d", 0.35 * wake);
      glow(ctx, w * 0.8, h * 0.7, h * 0.8, "#5d3c91", 0.4 * wake);
      ctx.fillStyle = PALE;
      for (let i = 0; i < 130; i++) {
        ctx.globalAlpha = wake * (0.15 + 0.6 * Math.sin(t * (0.6 + hash(i, 1)) + i) ** 2);
        glint(ctx, hash(i, 2) * w, hash(i, 3) * h, 1 + hash(i, 4) * 2.6);
      }
      ctx.globalAlpha = 1;
    }

    // Rings of letters close around the name, then spin up
    const seal = smooth((t - AT.seal) / 1.6);
    if (seal > 0 && !burst) {
      const rush = Math.max(0, t - AT.seal - 1.6);
      const tight = 1 - smooth((t - AT.burst + 0.55) / 0.55) * 0.75;
      glow(ctx, cx, cy, R * 1.5, VIOLET, 0.42 * seal);
      [1, 0.84].forEach((r, j) => {
        const dir = j ? -1 : 1;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(dir * (t * 0.25 + rush ** 3 * 0.5));
        ctx.strokeStyle = j ? VIOLET : AMBER;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.9 * seal;
        ctx.beginPath();
        ctx.arc(0, 0, R * r * tight, 0, TAU * seal);
        ctx.stroke();
        const n = j ? 28 : 36;
        for (let i = 0; i < n * seal; i++) {
          const a = (i / n) * TAU;
          rune(ctx, Math.cos(a) * R * (r - 0.075) * tight, Math.sin(a) * R * (r - 0.075) * tight, R * 0.032, a + Math.PI / 2, i + j * 70);
        }
        ctx.restore();
      });
    }

    // A point of light writes her name
    const pen = clamp((t - AT.write) / (AT.written - AT.write));
    if (t < AT.burst) {
      const shown = left - 10 + pen * (nameWidth + 20);
      if (pen > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, shown, h);
        ctx.clip();
        const gold = ctx.createLinearGradient(left, 0, left + nameWidth, 0);
        const shine = ((t * 0.4) % 1.4) - 0.2;
        gold.addColorStop(0, "#e0a962");
        gold.addColorStop(clamp(shine - 0.12, 0.001, 0.997), "#f6d399");
        gold.addColorStop(clamp(shine, 0.002, 0.998), "#ffffff");
        gold.addColorStop(clamp(shine + 0.12, 0.003, 0.999), "#f6d399");
        gold.addColorStop(1, "#e0a962");
        ctx.font = `400 ${size}px ${family}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.shadowColor = AMBER;
        ctx.shadowBlur = 26 + 10 * Math.sin(t * 3);
        ctx.fillStyle = gold;
        ctx.fillText(name, left, cy);
        ctx.restore();
      }
      if (pen < 1) {
        const enter = smooth(t / AT.write);
        const loops = Math.sin(pen * 34) * size * 0.32;
        const x = pen > 0 ? shown : -40 + (left + 30) * enter;
        const y = pen > 0 ? cy + loops : h * 0.75 + (cy - h * 0.75) * enter + Math.sin(t * 5) * 30 * (1 - enter);
        for (let i = 0; i < 3; i++) ember(x, y, 1.1, 0.9);
        glow(ctx, x, y, 90, AMBER, 0.75);
        ctx.fillStyle = "#ffffff";
        glint(ctx, x, y, 20 + Math.sin(t * 20) * 3, t * 2);
      }
    }

    if (!burst && t >= AT.burst) {
      burst = true;
      for (let i = 0; i < (w < 640 ? 170 : 340); i++) ember(cx + (Math.random() - 0.5) * nameWidth, cy + (Math.random() - 0.5) * size, 15, 1.7);
      onReveal();
    }
    if (burst) {
      const fade = 1 - k;
      glow(ctx, cx, cy, R * (1 + k * 5), PALE, fade ** 3);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(k * 2);
      ctx.strokeStyle = AMBER;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, hole + 3, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * TAU;
        rune(ctx, Math.cos(a) * (hole + 24), Math.sin(a) * (hole + 24), 9, a + Math.PI / 2, i);
      }
      ctx.restore();
    }

    embers = embers.filter((e) => t - e.born < e.life);
    ctx.globalCompositeOperation = "lighter";
    for (const e of embers) {
      e.x += e.vx * dt * 60;
      e.y += e.vy * dt * 60;
      e.vx *= 0.975;
      e.vy = e.vy * 0.975 + 0.02;
      glow(ctx, e.x, e.y, e.size * 1.6, e.color, 1 - (t - e.born) / e.life);
    }
    ctx.globalCompositeOperation = "source-over";

    if (t >= AT.end) onDone();
    else raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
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
 * The first thing she sees: a point of light writes her name in the dark,
 * rings of letters close around it, and it bursts open into the page. Plays once per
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
    let cancelled = false;
    const begin = () => {
      if (cancelled) return;
      stop = play(
        canvas,
        setCaption,
        () => {
          setRevealing(true);
          hold(false);
          document.body.style.overflow = "";
        },
        finish,
      );
    };
    // Letters are sampled from the font, so wait for it, but not for long.
    void Promise.race([document.fonts.load("400 40px " + getComputedStyle(canvas).fontFamily.split(",")[0]), new Promise((r) => window.setTimeout(r, 1200))]).then(begin, begin);
    const key = (e: KeyboardEvent) => e.key === "Escape" && finish();
    window.addEventListener("keydown", key);
    return () => {
      cancelled = true;
      stop();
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
        <div className={`opening fixed inset-0 z-[100] ${revealing ? "pointer-events-none" : "bg-[#070e17]"}`}>
          <canvas key={run} ref={canvasRef} aria-hidden className="h-full w-full font-script" />
          {!revealing && (
            <>
              <p aria-hidden className="absolute inset-x-6 bottom-[7%] min-h-10 text-center font-serif text-xl text-[#f1ead9] italic sm:text-3xl">
                {caption >= 0 && (
                  <span key={caption} className="opening-line">
                    {CAPTIONS[caption].text}
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={finish}
                className="absolute right-4 bottom-5 inline-flex min-h-11 items-center gap-2 border border-[#d9a15b]/40 px-4 text-xs font-semibold text-[#f1ead9]/70 transition hover:text-[#f1ead9]"
              >
                Skip <SkipForward className="size-3.5" />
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
      <Sparkles className="mr-2 size-3.5" /> Cast the opening again
    </button>
  );
}
