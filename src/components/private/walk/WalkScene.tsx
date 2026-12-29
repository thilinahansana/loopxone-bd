"use client";

import { MagicCanvas, type Paint } from "@/components/magic/MagicCanvas";
import { heart, kitten, person, world } from "@/components/private/walk/art";

const paint: Paint = (ctx, { w, h, t }) => {
  const s = h / 300;
  ctx.scale(s, s);
  const vw = w / s;
  world(ctx, vw, 300, t * 60, 245, 0.5 + 0.5 * Math.sin(t * 0.12 - 1), t);
  const x = vw / 2;
  const hop = Math.max(0, Math.sin(t * 1.5)) ** 2 * 46;
  for (let i = 0; i < 3; i++) heart(ctx, x + 60 + i * 34, 165 + Math.sin(t * 3 + i) * 6, 8, "#ff8fb1");
  kitten(ctx, x - 48, 245, t, true, false);
  person(ctx, x, 245 - hop, { hair: "#33211f", dress: "#ff9dbb", extra: "bow" }, { t, walking: true, airborne: hop > 4 });
};

/** She and her kitten, out for a walk. */
export const WalkScene = ({ className }: { className?: string }) => <MagicCanvas paint={paint} className={className} />;
