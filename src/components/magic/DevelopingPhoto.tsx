"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Starfield } from "@/components/animations/Starfield";

/** A photo that clears out of moonlit mist the first time it is seen. */
export function DevelopingPhoto({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [loaded, setLoaded] = useState(false);
  const markLoaded = useCallback(() => setLoaded(true), []);
  const clear = inView && loaded;

  // The picture may have finished before this component was listening.
  useEffect(() => {
    if (imgRef.current?.complete) markLoaded();
  }, [markLoaded]);

  return (
    <span ref={ref} className={`relative block overflow-hidden ${className}`}>
      <motion.span
        className="block size-full"
        initial={false}
        animate={clear ? { filter: "blur(0px) brightness(1) saturate(1)", scale: 1 } : { filter: "blur(22px) brightness(1.7) saturate(0.2)", scale: 1.16 }}
        transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated media */}
        <img ref={imgRef} src={src} alt={alt} loading="lazy" onLoad={markLoaded} onError={markLoaded} className="size-full object-cover" />
      </motion.span>
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#a9dcd6cc,#5d3c91cc)]"
        initial={false}
        animate={{ opacity: clear ? 0 : 0.75 }}
        transition={{ duration: 1.8 }}
      >
        <Starfield count={18} seed={5} />
      </motion.span>
    </span>
  );
}
