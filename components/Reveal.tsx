"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, ReactNode } from "react";

/** Scroll-linked reveal: children fade/slide in as the block enters the
 *  viewport, with an optional parallax offset tied to scroll position. */
export default function Reveal({
  children,
  delay = 0,
  className = "",
  y = 32,
  parallax = 0,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  /** px of scroll-linked vertical drift across the element's viewport pass */
  parallax?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const drift = useTransform(scrollYProgress, [0, 1], [parallax, -parallax]);

  return (
    <motion.div
      ref={ref}
      style={parallax ? { y: drift } : undefined}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.65, 0.35, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
