"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useStamps } from "./StampProvider";

/**
 * Marks an element as a stamp zone: hovering it for a moment presses the
 * stamp and leaves an ink impression.
 *
 * The wrapper is a client component so the section components that use it
 * can stay server components.
 */
export default function StampZone({
  text,
  color,
  children,
  className = "",
}: {
  text: string;
  color: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { registerZone } = useStamps();

  useEffect(() => {
    if (!ref.current) return;
    return registerZone({ text, color, el: ref.current });
  }, [text, color, registerZone]);

  return (
    <div ref={ref} data-stamp={text} data-stamp-color={color} className={className}>
      {children}
    </div>
  );
}
