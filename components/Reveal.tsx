"use client";

import { useEffect, useRef, useState, ReactNode } from "react";

/**
 * Scroll-reveal that CANNOT strand content invisible:
 *  - reveals as soon as the element enters the viewport,
 *  - reveals automatically after a short timeout even if
 *    IntersectionObserver never fires (hydration quirks, bots,
 *    print, find-in-page jumps, etc.),
 *  - renders fully visible when JS is disabled.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(threshold = 0.12) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    // Already on screen at mount? Show immediately.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setVisible(true);
            io.disconnect();
          }
        }
      },
      { threshold, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    // Hard fallback: never stay hidden longer than 2.5s after mount.
    const t = setTimeout(() => setVisible(true), 2500);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, [threshold]);

  return { ref, visible };
}

export default function Reveal({
  children,
  delay = 0,
  className = "",
  flip = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** enter with a 3D rotateX flip (perspective tilt from below) */
  flip?: boolean;
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? "none"
          : flip
            ? "perspective(1100px) rotateX(16deg) translateY(42px) scale(0.985)"
            : "translateY(24px)",
        transformOrigin: "center bottom",
        transition: `opacity 0.7s cubic-bezier(0.22,0.61,0.36,1) ${delay}s, transform 0.7s cubic-bezier(0.22,0.61,0.36,1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}
