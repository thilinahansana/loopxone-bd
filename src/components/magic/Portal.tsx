"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AMBER, glint, glow, hash, MOON, PALE, rune, smooth, TAU, VIOLET } from "@/components/magic/draw";

/** Colours of the doorway, and how many points its star has. */
type Look = { colors: [string, string]; points: number };

/** Every page is entered through its own doorway. */
const LOOKS: Record<string, Look> = {
  "/birthday": { colors: [AMBER, VIOLET], points: 7 },
  "/birthday/wishes": { colors: [AMBER, "#e58d6b"], points: 5 },
  "/birthday/about": { colors: [MOON, AMBER], points: 9 },
  "/private": { colors: [VIOLET, AMBER], points: 7 },
  "/private/letter": { colors: [AMBER, "#f2a3c4"], points: 5 },
  "/private/memories": { colors: [MOON, "#72b4da"], points: 8 },
  "/private/music": { colors: ["#f2a3c4", VIOLET], points: 9 },
  "/private/reasons": { colors: ["#f2a3c4", AMBER], points: 11 },
  "/private/treasure-hunt": { colors: [MOON, AMBER], points: 8 },
  "/private/gifts": { colors: [AMBER, VIOLET], points: 5 },
  "/private/walk": { colors: ["#f2a3c4", AMBER], points: 7 },
  "/private/finale": { colors: [PALE, VIOLET], points: 13 },
};

const CLOSE = 0.7;
const OPEN = 1;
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
 * Page transitions. A ring of letters draws shut around the page, turns in the
 * dark while the next one loads, and widens into a doorway on the other side.
 * Mounted once in the root layout; the admin is left alone.
 */
export function Portal() {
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
      const dark = phase === "opening" ? smooth(1 - t / OPEN) : phase === "closing" ? smooth(t / CLOSE) : 1;
      const [main, second] = look.colors;
      const resting = Math.min(w, h) * 0.17 * (1 + 0.04 * Math.sin(spun * 5));
      const hole = k * full;

      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      if (hole > 1) ctx.arc(cx, cy, hole, 0, TAU, true);
      ctx.fillStyle = "#0a141f";
      ctx.fill("evenodd");

      // The doorway's rim: it rides the edge of the opening, then rests in the middle.
      const r = Math.max(hole, resting);
      ctx.save();
      ctx.translate(cx, cy);
      glow(ctx, 0, 0, resting * 3.2, second, 0.55 * dark);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 90; i++) {
        // Embers drawn along spiral paths into (or out of) the door
        const life = (hash(i, 1) + spun * (0.5 + hash(i, 2) * 0.5)) % 1;
        const out = phase === "opening" ? life : 1 - life;
        const a = hash(i, 3) * TAU + out * 2.4 + spun;
        const d = r + out * Math.min(w, h) * 0.5;
        glow(ctx, Math.cos(a) * d, Math.sin(a) * d, 5 + hash(i, 4) * 13, i % 2 ? main : second, Math.sin(life * Math.PI) * 0.8);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = Math.max(dark, 0.25);
      ctx.lineCap = "round";
      ctx.strokeStyle = main;
      for (let j = 0; j < 3; j++) {
        ctx.lineWidth = 3 - j * 0.8;
        ctx.beginPath();
        const start = spun * (j % 2 ? -1.8 : 1.4) + j * 2;
        ctx.arc(0, 0, r * (1 + j * 0.035) + j * 5, start, start + TAU * (0.88 - j * 0.16));
        ctx.stroke();
      }
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = PALE;
      const letters = Math.min(64, Math.round((r * TAU) / 30));
      for (let i = 0; i < letters; i++) {
        const a = (i / letters) * TAU - spun * 0.7;
        rune(ctx, Math.cos(a) * (r + 30), Math.sin(a) * (r + 30), 8, a + Math.PI / 2, i);
      }
      if (hole < resting) {
        ctx.globalAlpha = 1 - hole / resting;
        ctx.strokeStyle = second;
        ctx.lineWidth = 1.4;
        ctx.rotate(spun * 0.9);
        ctx.beginPath();
        const hop = Math.floor((look.points - 1) / 2);
        for (let i = 0; i <= look.points * (look.points === 8 ? 3 : 1); i++) {
          const a = ((i * hop) / look.points) * TAU;
          ctx.lineTo(Math.cos(a) * resting * 0.86, Math.sin(a) * resting * 0.86);
        }
        ctx.stroke();
        glow(ctx, 0, 0, resting * 0.7, main, 0.9);
        ctx.fillStyle = PALE;
        glint(ctx, 0, 0, resting * 0.3, -spun * 2);
      }
      ctx.restore();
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

  return <canvas ref={ref} aria-hidden style={{ display: "none" }} className="fixed inset-0 z-[99] h-full w-full" />;
}
