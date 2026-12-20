"use client";

import { motion, type HTMLMotionProps } from "framer-motion";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
  y?: number;
};

/** Fade-and-rise reveal. Respects reduced motion via MotionConfig. */
export function Reveal({ delay = 0, inView = false, y = 24, children, ...rest }: RevealProps) {
  const target = { opacity: 1, y: 0, filter: "blur(0px)" };
  return (
    <motion.div
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      {...(inView
        ? { whileInView: target, viewport: { once: true, margin: "-60px" } }
        : { animate: target })}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
