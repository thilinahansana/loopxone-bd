"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

type Look = { edge: (a: number) => [number, number]; night: boolean; colors: string[]; glyphs: string };

const TAU = Math.PI * 2;
const polar = (radius: (a: number) => number) => (a: number): [number, number] => {
  const r = radius(a);
  return [Math.sin(a) * r, -Math.cos(a) * r];
};
const heart = (a: number): [number, number] => [
  Math.sin(a) ** 3,
  -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16,
];
const star = polar((a) => {
  // Straight-sided five-pointed star
  const slice = TAU / 5;
  const k = Math.abs((((a % slice) + slice) % slice) - slice / 2) / (slice / 2);
  return 0.46 / (0.46 + (1 - 0.46) * (1 - k));
});
const flower = (petals: number) => polar((a) => 0.72 + 0.28 * Math.abs(Math.cos((a * petals) / 2)));
const circle = polar(() => 0.9);
const diamond = polar((a) => 1 / (Math.abs(Math.sin(a)) * 1.25 + Math.abs(Math.cos(a))));

const ROSE = ["#b54768", "#d4688a", "#e88ba6", "#f3aebf"];
const GOLD = ["#c6a16b", "#e3c99a", "#fff3dc", "#a8834f"];
const PETALS = "@o*~',";
const STARS = "*+.:'";

/** Every page is entered through its own shape. */
const LOOKS: Record<string, Look> = {
  "/birthday": { edge: heart, night: false, colors: ROSE, glyphs: PETALS },
  "/birthday/wishes": { edge: star, night: false, colors: ["#6b2737", "#b0586a", "#c6a16b"], glyphs: STARS },
  "/birthday/about": { edge: flower(5), night: false, colors: ["#e0662f", "#f0a53a", "#a3263a"], glyphs: PETALS },
  "/private": { edge: heart, night: true, colors: ["#8a1622", "#c4262f", "#ee4a45", "#ffd6dc"], glyphs: PETALS },
  "/private/letter": { edge: heart, night: true, colors: GOLD, glyphs: PETALS },
  "/private/memories": { edge: circle, night: true, colors: ["#547ab0", "#b0cee6", "#fafcff"], glyphs: STARS },
  "/private/music": { edge: circle, night: true, colors: GOLD, glyphs: "d'*o+" },
  "/private/reasons": { edge: flower(13), night: true, colors: ["#f09c14", "#ffd03c", "#aa5208"], glyphs: PETALS },
  "/private/treasure-hunt": { edge: diamond, night: true, colors: ["#4eaacc", "#b2e8f4", "#ffaad2"], glyphs: STARS },
  "/private/gifts": { edge: star, night: true, colors: GOLD, glyphs: STARS },
  "/private/finale": { edge: flower(8), night: true, colors: ["#e26292", "#ffb4c8", "#fff6f0"], glyphs: PETALS },
};

const CLOSE = 0.55;
const OPEN = 0.9;
/** Uncovers the page even if it never arrives. */
const PATIENCE = 9000;

const EVENT = "journey";
type Request = { path: string; go: () => void };

/** Closes the curtain, runs `go`, and opens again when `arrive` is called. */
export function travel(path: string, go: () => void) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) go();
  else window.dispatchEvent(new CustomEvent<Request>(EVENT, { detail: { path, go } }));
}
export const arrive = () => window.dispatchEvent(new Event(`${EVENT}:arrive`));

/**
 * Page transitions. The screen closes through a shape that belongs to the
 * page she is going to, dust swirls while it loads, and it opens again on the
 * other side. Mounted once in the root layout; the admin is left alone.
 */
export function Journey() {
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    arrive();
  }, [pathname]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const root = document.documentElement;
    const family = getComputedStyle(canvas).fontFamily;
    let phase: "idle" | "closing" | "waiting" | "opening" = "idle";
    let look = LOOKS["/birthday"];
    let go: () => void = () => undefined;
    let arrived = false;
    let t = 0;
    let spun = 0;
    let last = 0;
    let raf = 0;
    let patience = 0;

    const finish = () => {
      phase = "idle";
      canvas.style.display = "none";
      cancelAnimationFrame(raf);
      window.clearTimeout(patience);
      delete root.dataset.covered;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.034);
      last = now;
      t += dt;
      spun += dt;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      const full = Math.hypot(w, h) * 1.35;

      let k = 0;
      if (phase === "closing") {
        k = Math.max(0, 1 - t / CLOSE) ** 1.8;
        if (t >= CLOSE) {
          phase = "waiting";
          t = 0;
          root.dataset.covered = "";
          go();
        }
      } else if (phase === "waiting" && arrived && t > 0.22) {
        phase = "opening";
        t = 0;
        delete root.dataset.covered;
      }
      if (phase === "opening") {
        k = Math.min(1, t / OPEN) ** 2.1;
        if (t >= OPEN) return finish();
      }
      const r = k * full;

      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      if (r > 1) {
        for (let i = 0; i <= 160; i++) {
          const [x, y] = look.edge((i / 160) * TAU);
          if (i) ctx.lineTo(cx + x * r, cy + y * r);
          else ctx.moveTo(cx + x * r, cy + y * r);
        }
        ctx.closePath();
      }
      ctx.fillStyle = look.night ? "#160e13" : "#fbf6ef";
      ctx.fill("evenodd");

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      // Dust along the edge, and streaming towards (or away from) the middle
      const count = w < 640 ? 420 : 900;
      const spread = Math.hypot(w, h) * 0.62;
      const flow = phase === "opening" ? 1 + t * 2.6 : phase === "closing" ? 1.9 - (t / CLOSE) * 1.1 : 0.8;
      const swirl = spun * 1.5;
      const fade = phase === "opening" ? Math.max(0, 1 - t / (OPEN * 0.85)) : Math.min(1, spun * 5);
      ctx.globalAlpha = fade;
      for (let i = 0; i < count; i++) {
        // Two independent sequences, so the swarm fills the screen evenly.
        const seed = (i * 0.754877) % 1;
        const depth = (i * 0.56984) % 1;
        const a = seed * TAU + swirl * (1.2 - depth);
        const out = (0.05 + depth ** 0.7) * spread * flow;
        ctx.fillStyle = look.colors[i % look.colors.length];
        ctx.font = `700 ${9 + (i % 4) * 2}px ${family}`;
        ctx.fillText(look.glyphs[i % look.glyphs.length], cx + Math.cos(a) * out, cy + Math.sin(a) * out * 0.8);
      }
      ctx.globalAlpha = 1;
      const rim = r > 4 ? 170 : 90;
      // While waiting, the rim gathers into a small beating shape.
      const beat = 1 + 0.12 * Math.max(0, Math.sin(spun * 9));
      const size = Math.max(r, 46 * beat * (phase === "waiting" ? 1 : 0));
      if (size > 0) {
        ctx.font = `700 16px ${family}`;
        for (let i = 0; i < rim; i++) {
          const [x, y] = look.edge((i / rim) * TAU);
          const loose = r > 4 ? 1 + (((i * 0.61803 + spun * 3) % 1) - 0.4) * 0.09 : 1;
          ctx.fillStyle = look.colors[i % look.colors.length];
          ctx.fillText(look.glyphs[(i + Math.floor(spun * 12)) % look.glyphs.length], cx + x * size * loose, cy + y * size * loose);
        }
      }
    };

    const begin = ({ path, go: run }: Request) => {
      if (phase !== "idle") return;
      look = LOOKS[path] ?? LOOKS[path.startsWith("/private") ? "/private" : "/birthday"];
      go = run;
      arrived = false;
      t = 0;
      spun = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvas.style.display = "block";
      phase = "closing";
      last = performance.now();
      raf = requestAnimationFrame(frame);
      patience = window.setTimeout(() => (arrived = true), PATIENCE);
    };

    const onRequest = (e: Event) => begin((e as CustomEvent<Request>).detail);
    const onArrive = () => {
      if (phase === "waiting") arrived = true;
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download") || link.origin !== window.location.origin) return;
      const to = link.pathname === "/" ? "/birthday" : link.pathname;
      const from = window.location.pathname;
      const ours = (p: string) => p.startsWith("/birthday") || p.startsWith("/private");
      if (to === from || !ours(to) || !ours(from)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // Next's own link handler stands down once the default is prevented.
      e.preventDefault();
      if (phase === "idle") begin({ path: to, go: () => router.push(to + link.search + link.hash) });
    };
    window.addEventListener(EVENT, onRequest);
    window.addEventListener(`${EVENT}:arrive`, onArrive);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener(EVENT, onRequest);
      window.removeEventListener(`${EVENT}:arrive`, onArrive);
      document.removeEventListener("click", onClick, true);
      finish();
    };
  }, [router]);

  return <canvas ref={ref} aria-hidden style={{ display: "none" }} className="fixed inset-0 z-[99] h-full w-full font-sans" />;
}
