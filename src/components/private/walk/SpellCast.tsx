"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { chime } from "@/lib/bells";
import { CLOSE_ENOUGH, offBy, outline, SPELLS, type SpellId } from "@/components/private/walk/spells";

/**
 * She draws a glowing sign with her finger. After two tries that miss, the
 * next drawing always works, and the kitten can cast it for her at any time.
 */
export function SpellCast({ id, hint, clue, onCast, onDone }: { id: SpellId; hint: string | null; clue: string | null; onCast: () => void; onDone: () => void }) {
  const spell = SPELLS[id];
  const guide = useRef<SVGSVGElement>(null);
  const [trace, setTrace] = useState<[number, number][]>([]);
  const [misses, setMisses] = useState(0);
  const [cast, setCast] = useState(false);
  const drawing = useRef<number | null>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!cast) return;
    const notes = [1, 3, 5, 6].map((n, i) => window.setTimeout(() => chime(n), i * 110));
    const timer = window.setTimeout(() => done.current(), clue ? 4200 : 1900);
    return () => [...notes, timer].forEach(window.clearTimeout);
  }, [cast, clue]);

  const finish = () => {
    if (cast) return;
    setCast(true);
    onCast();
  };
  const at = (e: React.PointerEvent): [number, number] => {
    const r = guide.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };
  const lift = () => {
    if (drawing.current === null) return;
    drawing.current = null;
    if (trace.length < 6) return setTrace([]);
    if (misses >= 2 || offBy(trace, id) < CLOSE_ENOUGH) return finish();
    setMisses(misses + 1);
    setTrace([]);
    chime(null);
  };

  const path = outline(spell);
  return (
    <motion.div
      role="dialog"
      aria-label={`Draw ${spell.sign}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className={`absolute inset-0 z-30 flex touch-none flex-col items-center justify-start px-4 pt-24 text-center select-none ${cast ? "" : "bg-[radial-gradient(circle_at_50%_38%,#1b1440d9,#1b144066)]"}`}
      onPointerDown={(e) => {
        if (cast || drawing.current !== null || (e.target as Element).closest("button")) return;
        drawing.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        setTrace([at(e)]);
      }}
      onPointerMove={(e) => {
        if (drawing.current !== e.pointerId || cast) return;
        const p = at(e);
        setTrace((now) => (now.length > 400 ? now : [...now, p]));
      }}
      onPointerUp={lift}
      onPointerCancel={lift}
    >
      <div role="status" className="min-h-20 max-w-md">
        {cast ? (
          <motion.p initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }} className="font-display text-5xl [text-shadow:0_0_26px_currentColor]" style={{ color: spell.color }}>
            {spell.name}!
          </motion.p>
        ) : (
          <>
            <p className="font-serif text-lg italic">{misses === 0 ? (hint ?? spell.task) : misses === 1 ? "So close! Follow the dotted sign." : "The kitten is helping. Try once more."}</p>
            <p className="mt-1 font-display text-2xl" style={{ color: spell.color }}>Draw {spell.sign}</p>
          </>
        )}
      </div>
      <motion.svg ref={guide} aria-hidden viewBox="0 0 100 100" className="mt-3 size-[min(17rem,64vw,38dvh)] shrink-0 overflow-visible" animate={cast ? { scale: 1.7, opacity: 0, rotate: 12 } : { scale: 1, opacity: 1 }} transition={{ duration: 0.9 }}>
        <circle cx="50" cy="50" r="62" fill="none" stroke={spell.color} strokeOpacity=".3" strokeWidth=".6" />
        <circle cx="50" cy="50" r="58" fill="none" stroke={spell.color} strokeOpacity=".25" strokeWidth=".6" strokeDasharray="1 3" />
        <path d={path} fill="none" stroke={spell.color} strokeOpacity=".6" strokeWidth="2" strokeDasharray="0.1 4.5" strokeLinecap="round" />
        {trace.length === 0 && !cast && (
          <circle r="4" fill="#fff" style={{ filter: `drop-shadow(0 0 5px ${spell.color})` }}>
            <animateMotion dur="2.6s" repeatCount="indefinite" path={path} />
          </circle>
        )}
        <polyline points={(cast && trace.length < 6 ? spell.points : trace).map((p) => p.join(",")).join(" ")} fill="none" stroke={spell.color} strokeWidth="7" strokeOpacity=".35" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={(cast && trace.length < 6 ? spell.points : trace).map((p) => p.join(",")).join(" ")} fill="none" stroke="#fffdf2" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </motion.svg>
      {!cast && (
        <button type="button" onClick={finish} className="mt-7 min-h-11 rounded-full bg-[#161a3acc] px-5 text-sm text-ivory/85 hover:text-ivory">
          Let the kitten cast it
        </button>
      )}
      {cast && clue && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="sheet absolute top-48 mx-4 max-w-sm px-5">
          <p className="text-sm font-bold text-[#855516]">You found a clue</p>
          <p className="mt-1 font-serif text-xl italic">{clue}</p>
        </motion.div>
      )}
    </motion.div>
  );
}
