"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import type { Impression } from "@/lib/stamps";
import StampImpression from "./StampImpression";

/** The layer that holds every committed impression, in document space. */
export function StampImpressionLayer({ stamps }: { stamps: Impression[] }) {
  if (stamps.length === 0) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-30">
      {stamps.map((impression) => (
        <StampImpression key={impression.id} impression={impression} />
      ))}
    </div>
  );
}

/**
 * The rubber stamp that trails the cursor. It lags behind the pointer on a
 * spring and tilts with the direction of travel, so it reads as an object
 * being carried rather than a cursor replacement. The native cursor stays
 * visible — links and text selection must keep working.
 */
export default function StampCursor({ activeZoneId }: { activeZoneId: string | null }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 380, damping: 28 });
  const sy = useSpring(y, { stiffness: 380, damping: 28 });
  const tilt = useMotionValue(0);
  const stilt = useSpring(tilt, { stiffness: 160, damping: 18 });
  const prev = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (reduced) {
        x.set(e.clientX);
        y.set(e.clientY);
        return;
      }
      const dx = e.clientX - prev.current.x;
      const dy = e.clientY - prev.current.y;
      prev.current = { x: e.clientX, y: e.clientY };
      x.set(e.clientX);
      y.set(e.clientY);
      // Tilt away from the direction of travel, capped at 10 degrees.
      if (dx !== 0 || dy !== 0) {
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        const capped = Math.max(-10, Math.min(10, (angle + 90) * 0.18));
        tilt.set(capped);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [x, y, tilt, reduced]);

  if (reduced) return null;

  const overZone = activeZoneId !== null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[90]"
      style={{ x: sx, y: sy, rotate: stilt }}
    >
      <motion.div
        className="absolute -left-5 -top-9 origin-bottom-left"
        animate={{ scale: overZone ? 1.15 : 1, opacity: overZone ? 0.9 : 0.45 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
      >
        <svg width="40" height="48" viewBox="0 0 40 48" className="text-ink">
          {/* the wooden handle */}
          <path
            d="M20 2c4 0 6 3 6 6v10c0 3-2 5-6 5s-6-2-6-5V8c0-3 2-6 6-6z"
            fill="currentColor"
            opacity="0.55"
          />
          <rect x="14" y="22" width="12" height="6" rx="2" fill="currentColor" opacity="0.7" />
          {/* the stamping base */}
          <path
            d="M6 28h28l3 12a4 4 0 01-4 5H7a4 4 0 01-4-5l3-12z"
            fill="currentColor"
            opacity="0.8"
          />
          <rect x="4" y="42" width="32" height="4" rx="1.5" fill="currentColor" />
        </svg>
      </motion.div>
    </motion.div>
  );
}
