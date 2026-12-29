"use client";

import { useEffect, useRef } from "react";
import { whenUncovered } from "@/components/magic/curtain";

/**
 * A title whose letters condense out of light the first time it is seen.
 * Search engines and screen readers get the plain text, and it simply shows
 * when the visitor prefers reduced motion.
 */
export function SpellText({ children, className = "" }: { children: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.spell = "waiting";
    let cancel = () => undefined as void;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      cancel = whenUncovered(() => {
        el.dataset.spell = "cast";
      });
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancel();
      delete el.dataset.spell;
    };
  }, [children]);

  let index = 0;
  return (
    <span ref={ref} className={`spell ${className}`}>
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {children.split(" ").map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="spell-word">
              {[...word].map((letter, i) => (
                <span key={i} className="spell-letter" style={{ "--i": index++ } as React.CSSProperties}>
                  {letter}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
