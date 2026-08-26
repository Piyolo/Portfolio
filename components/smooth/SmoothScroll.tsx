"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Momentum smooth-scrolling that plays nice with framer-motion's useScroll. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // debug aid: /?seg=N jumps straight into the pinned work sequence
    const seg = new URLSearchParams(window.location.search).get("seg");
    if (seg !== null) {
      const el = document.getElementById("work");
      const n = parseFloat(seg);
      if (el && !Number.isNaN(n)) {
        // sticky range = container height minus one viewport; centers at i/(N-1)
        const total = el.offsetHeight - window.innerHeight;
        const y = el.offsetTop + total * (n / 5);
        setTimeout(() => lenis.scrollTo(y, { immediate: true, force: true }), 600);
      }
    }

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}
