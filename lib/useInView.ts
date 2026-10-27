"use client";

import { useEffect, useRef, useState } from "react";

/**
 * In-view tracking for the side-project video cards.
 *
 * The IntersectionObserver itself needs no client decision — this hook only
 * reports whether its element is on screen, so the card can pause decoding
 * work for videos you are not looking at. Falls back to "always in view"
 * where IntersectionObserver is unavailable (jsdom, ancient browsers).
 */
export function useInView<T extends HTMLElement>(options?: IntersectionObserverInit) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      options,
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [options]);

  return { ref, inView };
}
