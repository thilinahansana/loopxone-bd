"use client";

import { useEffect, useRef } from "react";
import { whenUncovered } from "@/components/ascii/curtain";
import { formFromDust } from "@/components/ascii/dust";

/**
 * A title that gathers out of golden dust the first time it is seen. The real
 * text is in the page from the start for search engines and screen readers,
 * and simply shows when the visitor prefers reduced motion.
 */
export function Decode({ children, className }: { children: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const show = () => {
      el.style.opacity = "";
    };
    el.style.opacity = "0";
    let stopDust = () => undefined as void;
    let stopWaiting = () => undefined as void;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      stopWaiting = whenUncovered(() => {
        void document.fonts.ready.then(() => {
          if (el.isConnected) stopDust = formFromDust(el, show);
        });
      });
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      stopWaiting();
      stopDust();
      show();
    };
  }, [children]);

  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}
