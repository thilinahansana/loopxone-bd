"use client";

import { useMemo } from "react";
import { MagicCanvas, type Paint } from "@/components/magic/MagicCanvas";
import { AMBER, clamp, glint, glow, hash, MOON, PALE, rune, TAU, VIOLET } from "@/components/magic/draw";

/** A singing disc: engraved rings that turn, with the song rising off the rim as light. */
export function Vinyl({ artworkUrl, spinning }: { artworkUrl?: string | null; spinning: boolean }) {
  const paint = useMemo<Paint>(
    () => (ctx, { w, h, t }) => {
      const R = Math.min(w, h) * 0.35;
      ctx.translate(w / 2, h / 2);
      glow(ctx, 0, 0, R * 1.75, VIOLET, spinning ? 0.5 : 0.28);
      ctx.lineCap = "round";
      for (let i = 0; i < 96; i++) {
        const a = (i / 96) * TAU;
        const wave = spinning ? Math.abs(Math.sin(t * 2.6 + i * 0.52) * Math.cos(t * 1.7 + i * 0.21)) : 0.05;
        const len = R * (0.03 + wave * 0.24);
        ctx.strokeStyle = i % 3 ? AMBER : MOON;
        ctx.globalAlpha = 0.35 + wave * 0.65;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * R * 1.07, Math.sin(a) * R * 1.07);
        ctx.lineTo(Math.cos(a) * (R * 1.07 + len), Math.sin(a) * (R * 1.07 + len));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const disc = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      disc.addColorStop(0, "#2d2450");
      disc.addColorStop(1, "#0f1a2c");
      ctx.fillStyle = disc;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#d9a15b";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.rotate(t * 0.7);
      ctx.lineWidth = 0.8;
      for (let i = 0; i < 13; i++) {
        ctx.strokeStyle = `rgba(205,184,255,${0.12 + 0.12 * hash(i, 1)})`;
        ctx.beginPath();
        ctx.arc(0, 0, R * (0.4 + i * 0.031), 0, TAU);
        ctx.stroke();
      }
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#e0b476";
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * TAU;
        rune(ctx, Math.cos(a) * R * 0.89, Math.sin(a) * R * 0.89, R * 0.034, a + Math.PI / 2, i + 11);
      }
      for (const a of [0, Math.PI]) {
        const shine = ctx.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R);
        shine.addColorStop(0, "rgba(255,240,207,0)");
        shine.addColorStop(1, "rgba(255,240,207,0.2)");
        ctx.fillStyle = shine;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, R * 0.8, a - 0.26, a + 0.26);
        ctx.fill();
      }
      ctx.fillStyle = "#8a6fbb";
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.34, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#f6d399";
      glint(ctx, 0, 0, R * 0.26, 0);
      ctx.rotate(-t * 0.7);
      if (!spinning) return;
      for (let i = 0; i < 22; i++) {
        const life = (t * 0.2 + hash(i, 1)) % 1;
        const a = hash(i, 2) * TAU + life * 1.4;
        const d = R * (1.1 + life * 0.45);
        ctx.globalAlpha = clamp(Math.sin(life * Math.PI));
        ctx.fillStyle = PALE;
        glow(ctx, Math.cos(a) * d, Math.sin(a) * d, 11, i % 2 ? AMBER : VIOLET, 0.8);
        glint(ctx, Math.cos(a) * d, Math.sin(a) * d, 4, life * 4);
      }
    },
    [spinning],
  );

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[26rem]">
      <MagicCanvas paint={paint} running={spinning} stillAt={3} className="size-full" />
      {artworkUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated media
        <img
          src={artworkUrl}
          alt=""
          className="absolute top-1/2 left-1/2 aspect-square w-[23%] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover ring-2 ring-gold"
        />
      )}
    </div>
  );
}
