"use client";

import { motion, type HTMLMotionProps } from "framer-motion";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
};

/** Lifts its content out of the mist and lets it settle. */
export function Reveal({ delay = 0, inView = false, children, ...rest }: RevealProps) {
  const target = { opacity: 1, y: 0, scale: 1 };
  return (
    <motion.div
      initial={{ opacity: 0, y: 38, scale: 0.975 }}
      {...(inView ? { whileInView: target, viewport: { once: true, margin: "-60px" } } : { animate: target })}
      transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
