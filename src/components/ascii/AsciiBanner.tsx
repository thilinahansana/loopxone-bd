"use client";

import { useMemo } from "react";
import { AsciiCanvas, type Scene } from "@/components/ascii/AsciiCanvas";
import { blockText } from "@/components/ascii/font";

const PX = 3;
const PY = 2;

/**
 * Big letters built from small characters. A band of light
 * keeps sweeping across them. `text` is also read by screen readers.
 */
export function AsciiBanner({
  text,
  tone = "night",
  className = "",
}: {
  text: string;
  tone?: "paper" | "night";
  className?: string;
}) {
  const bitmap = useMemo(() => blockText(text), [text]);
  // Each pixel is a block of characters, slightly taller than wide.
  const cols = bitmap[0].length * PX;

  const scene = useMemo<Scene>(() => {
    const ink = tone === "paper" ? ["#6b2737", "#7d3044", "#c26a7c"] : ["#c6a16b", "#e3c99a", "#fff3dc"];
    return (g, t) => {
      for (let y = 0; y < g.rows; y++) {
        for (let x = 0; x < g.cols; x++) {
          if (bitmap[Math.floor(y / PY)][Math.floor(x / PX)] !== "#") continue;
          const sweep = ((t * 0.32) % 1.6) * g.cols - (x + y * 2);
          const glow = sweep > 0 && sweep < 9;
          const pulse = Math.sin(x * 0.35 + y - t * 2) > 0.7;
          g.put(x, y, glow ? "*" : pulse ? "%" : "#", glow ? ink[2] : pulse ? ink[1] : ink[0]);
        }
      }
    };
  }, [bitmap, tone]);

  return (
    <span className={`block ${className}`}>
      <span className="sr-only">{text}</span>
      <AsciiCanvas scene={scene} cols={cols} rows={5 * PY} fps={16} density={1.45} />
    </span>
  );
}
