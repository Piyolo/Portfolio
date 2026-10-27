"use client";

import type { Impression } from "@/lib/stamps";

/**
 * One committed ink impression. The rough edge comes from an SVG turbulence
 * filter displacing the strokes, so it reads as pressed ink rather than a
 * printed rectangle.
 */
export default function StampImpression({
  impression,
}: {
  impression: Impression;
}) {
  const filterId = `ink-${impression.id.replace(/[^a-zA-Z0-9-]/g, "")}`;

  return (
    <div
      data-stamp-impression
      aria-hidden
      className="pointer-events-none absolute z-30 mix-blend-multiply"
      style={{
        left: impression.docX,
        top: impression.docY,
        opacity: impression.opacity,
        transform: `translate(-50%, -50%) rotate(${impression.rotation}deg)`,
      }}
    >
      <svg width="320" height="120" viewBox="0 0 320 120" className="overflow-visible">
        <defs>
          <filter id={filterId} x="-12%" y="-25%" width="124%" height="150%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.04"
              numOctaves="3"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="4"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
        <g filter={`url(#${filterId})`}>
          <rect
            x="6"
            y="14"
            width="308"
            height="92"
            rx="4"
            fill="none"
            stroke={impression.color}
            strokeWidth="7"
          />
          <rect
            x="16"
            y="24"
            width="288"
            height="72"
            rx="2"
            fill="none"
            stroke={impression.color}
            strokeWidth="2"
          />
          <text
            x="160"
            y="74"
            textAnchor="middle"
            className="font-display"
            fontSize="42"
            letterSpacing="2"
            fill={impression.color}
          >
            {impression.text}
          </text>
        </g>
      </svg>
    </div>
  );
}
