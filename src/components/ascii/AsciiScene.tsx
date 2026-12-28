"use client";

import { useMemo } from "react";
import { AsciiCanvas, CELL_ASPECT, type Scene } from "@/components/ascii/AsciiCanvas";
import { dandelion, lotus, lotusPalettes, sunflower, sunflowerPalettes } from "@/components/ascii/scenes/flowers";
import { shaded } from "@/components/ascii/scenes/shared";
import { galaxy, galaxyPalettes, planet, planetPalettes, sea, seaPalettes } from "@/components/ascii/scenes/sky";
import { butterfly, butterflyPalettes, diamond, diamondPalettes } from "@/components/ascii/scenes/wonders";

const night = { aspect: CELL_ASPECT };
const paper = { aspect: CELL_ASPECT, tone: "paper" as const };

/** Each page has its own animation. Add one here, then use it with `<AsciiScene name="..." />`. */
const SCENES = {
  galaxy: () => shaded(galaxy, galaxyPalettes, night),
  planet: () => shaded(planet, planetPalettes, night),
  sea: () => shaded(sea, seaPalettes, night),
  sunflower: () => shaded(sunflower, sunflowerPalettes, night),
  lotus: () => shaded(lotus, lotusPalettes, night),
  diamond: () => shaded(diamond, diamondPalettes, night),
  butterfly: () => shaded(butterfly, butterflyPalettes, paper),
  dandelion: () => dandelion(CELL_ASPECT),
} satisfies Record<string, () => Scene>;

export function AsciiScene({ name, cell = 9, className = "" }: { name: keyof typeof SCENES; /** Character height in pixels. */ cell?: number; className?: string }) {
  const scene = useMemo(() => SCENES[name](), [name]);
  return (
    <div aria-hidden className={`pointer-events-none ${className}`}>
      <AsciiCanvas scene={scene} cell={cell} fps={16} stillAt={3} className="h-full w-full" />
    </div>
  );
}
