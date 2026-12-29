"use client";

import { useMemo } from "react";
import { MagicCanvas, type Paint } from "@/components/magic/MagicCanvas";
import { academy, boats, fireflies, messenger, moonflower, orb, orrery, sigil, starflower, wayfinder, wishes } from "@/components/magic/scenes";

/** Each page has its own enchantment. Add one here, then use `<MagicScene name="..." />`. */
const SCENES = {
  academy: () => academy(0.73),
  academyCentred: () => academy(0.5),
  orrery: () => orrery,
  orb: () => orb,
  boats,
  starflower: () => starflower,
  wayfinder: () => wayfinder,
  moonflower: () => moonflower,
  messenger: () => messenger,
  wishes: () => wishes,
  fireflies: () => fireflies,
  sigil: () => sigil(false),
  sigilAwake: () => sigil(true),
} satisfies Record<string, () => Paint>;

export function MagicScene({ name, className = "" }: { name: keyof typeof SCENES; className?: string }) {
  const paint = useMemo(() => SCENES[name](), [name]);
  return (
    <div aria-hidden className={`pointer-events-none ${className}`}>
      <MagicCanvas paint={paint} className="h-full w-full" />
    </div>
  );
}
