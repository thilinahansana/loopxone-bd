"use client";

import { motion, type HTMLMotionProps } from "framer-motion";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
};

/** Moves in whole steps, like lines being printed, instead of gliding. */
const inSteps = (t: number) => Math.ceil(t * 9) / 9;

/** Prints its content into place, a few lines at a time. */
export function Reveal({ delay = 0, inView = false, children, ...rest }: RevealProps) {
  const target = { opacity: 1, y: 0 };
  return (
    <motion.div
      initial={{ opacity: 0, y: 27 }}
      {...(inView ? { whileInView: target, viewport: { once: true, margin: "-60px" } } : { animate: target })}
      transition={{ duration: 0.55, delay, ease: inSteps }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
