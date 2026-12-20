"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Reveals `text` a few characters at a time while `active` is true.
 * Shows everything immediately for reduced-motion users or when `skip` is set.
 */
export function useTypewriter(text: string, active: boolean, { speed = 22, skip = false } = {}) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);
  const instant = reduce || skip;

  useEffect(() => {
    if (!active || instant) return;
    setCount(0);
    const step = Math.max(1, Math.round(text.length / 900)); // long letters type faster
    const id = window.setInterval(() => {
      setCount((c) => {
        if (c >= text.length) {
          window.clearInterval(id);
          return c;
        }
        return Math.min(text.length, c + step);
      });
    }, speed);
    return () => window.clearInterval(id);
  }, [text, active, instant, speed]);

  const shown = !active ? "" : instant ? text : text.slice(0, count);
  return { shown, done: active && (instant || count >= text.length) };
}
