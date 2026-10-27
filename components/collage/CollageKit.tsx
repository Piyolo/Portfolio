import { memo, useMemo, type CSSProperties, type ReactNode } from "react";
import { readableText } from "@/lib/color";

/* =====================================================================
   CollageKit — the reusable craft supplies of the Collage Art theme:
   washi tape, polaroid prints, stickers, pushpins, hand-drawn doodles,
   torn paper edges, receipt zigzags and a cut-out art print.
   ===================================================================== */

/* ------------------------------ washi tape ------------------------------ */
export function Tape({
  color = "#E93A7D",
  pattern = "stripes",
  rotate = -6,
  className = "",
  x = "50%",
  centered = true,
}: {
  color?: string;
  pattern?: "stripes" | "dots" | "grid" | "plain";
  rotate?: number;
  className?: string;
  /** horizontal anchor (CSS left) */
  x?: string;
  /** translateX(-50%) so it centers on `x` */
  centered?: boolean;
}) {
  const layer =
    pattern === "dots"
      ? `radial-gradient(${color}78 1.6px, transparent 1.7px)`
      : pattern === "grid"
        ? `repeating-linear-gradient(0deg, ${color}59 0 1.5px, transparent 1.5px 9px), repeating-linear-gradient(90deg, ${color}59 0 1.5px, transparent 1.5px 9px)`
        : pattern === "plain"
          ? "none"
          : `repeating-linear-gradient(-48deg, ${color}6e 0 7px, ${color}33 7px 14px)`;

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute z-20 h-8 w-28 ${className}`}
      style={{
        ...(centered ? { left: x } : {}),
        backgroundImage: layer === "none" ? undefined : layer,
        backgroundColor: `${color}42`,
        backgroundSize: pattern === "dots" ? "8px 8px" : undefined,
        transform: centered
          ? `translateX(-50%) rotate(${rotate}deg)`
          : `rotate(${rotate}deg)`,
        clipPath:
          "polygon(2% 12%, 5% 0%, 95% 3%, 98% 14%, 100% 50%, 98% 86%, 95% 100%, 5% 97%, 2% 88%, 0% 50%)",
        boxShadow: "0 1px 3px rgba(33,29,25,0.20)",
        opacity: 0.92,
      }}
    />
  );
}

/* ------------------------------ polaroid ------------------------------ */
export function Polaroid({
  children,
  caption,
  tapeColor = "#F5B841",
  tapePattern = "stripes",
  rotate = 0,
  className = "",
  frameClassName = "",
  mediaClassName = "aspect-[4/3]",
  showTape = true,
}: {
  children: ReactNode;
  caption?: string;
  tapeColor?: string;
  tapePattern?: "stripes" | "dots" | "grid" | "plain";
  rotate?: number;
  className?: string;
  frameClassName?: string;
  mediaClassName?: string;
  showTape?: boolean;
}) {
  return (
    <figure
      className={`relative overflow-hidden sm:rotate-[var(--r)] ${className}`}
      style={{ "--r": `${rotate}deg` } as CSSProperties}
    >
      {showTape && (
        <Tape
          color={tapeColor}
          pattern={tapePattern}
          rotate={rotate * -1.6 - 3}
          className="-top-4"
        />
      )}
      <div
        className={`border border-ink/10 bg-chalk p-3 pb-4 shadow-card ${frameClassName}`}
      >
        <div className={`relative overflow-hidden bg-ink/5 ${mediaClassName}`}>
          {children}
        </div>
        {caption && (
          <figcaption className="mt-3 text-center font-hand text-xl leading-tight text-ink/75">
            {caption}
          </figcaption>
        )}
      </div>
    </figure>
  );
}

/* ------------------------------ sticker ------------------------------ */
export function Sticker({
  children,
  color = "#E4572E",
  textColor,
  rotate = -2,
  className = "",
}: {
  children: ReactNode;
  color?: string;
  /** Omit to auto-pick ink/chalk for AA contrast on `color`. */
  textColor?: string;
  rotate?: number;
  className?: string;
}) {
  return (
    <span
      className={`inline-block border-[2.5px] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] ${className}`}
      style={{
        backgroundColor: color,
        color: textColor ?? readableText(color),
        borderColor: "#FFFDF7",
        transform: `rotate(${rotate}deg)`,
        boxShadow:
          "0 3px 0 rgba(33,29,25,0.85), 0 10px 20px rgba(33,29,25,0.16)",
      }}
    >
      {children}
    </span>
  );
}

/* ------------------------------ pushpin ------------------------------ */
export function Pin({
  color = "#E4572E",
  className = "left-1/2 top-0",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute z-20 h-[18px] w-[18px] rounded-full ${className}`}
      style={{
        background: `radial-gradient(circle at 34% 28%, #ffffff 0 18%, ${color} 45%, rgba(33,29,25,0.25) 100%)`,
        boxShadow: "0 2px 4px rgba(33,29,25,0.45)",
        transform: "translate(-50%, -50%)",
      }}
    />
  );
}

/* ------------------------------ doodles ------------------------------ */
const DOODLE_PATHS = {
  star: "M12 2.6 L14.1 8.4 L20.3 8.9 L15.5 13 L17.2 19.2 L12 15.9 L6.8 19.2 L8.5 13 L3.7 8.9 L9.9 8.4 Z",
  sparkle:
    "M12 2 C13.2 7 14.8 9.8 20 12 C14.8 14.2 13.2 17 12 22 C10.8 17 9.2 14.2 4 12 C9.2 9.8 10.8 7 12 2 Z",
  squiggle: "M2 13 Q6 4 10 12 T18 12 T26 12",
  circle:
    "M12 3.2 C17.5 3 21 6.8 21 12 C21 17.2 17 21 12 21 C6.2 21 3 17.4 3.4 12 C3.8 7.2 7.6 3.4 12 3.2",
  arrow: "M3 21 C9 17 14 14 19 5 M19 5 L13.5 5.6 M19 5 L18.4 10.5",
  heart:
    "M12 20.5 C5.5 15.5 2.8 11.6 4.3 7.8 C5.8 4.6 9.6 4.2 12 7.4 C14.4 4.2 18.2 4.6 19.7 7.8 C21.2 11.6 18.5 15.5 12 20.5 Z",
  cross: "M6 4 L20 20 M20 4 L6 20",
  bolt: "M13 2 L5 13.5 L11 13.5 L9.5 22 L19 9.5 L13 9.5 Z",
  underline: "M2 15 C6 18 10 12 14 15 C18 18 22 12 26 15",
} as const;

export type DoodleKind = keyof typeof DOODLE_PATHS;

export function Doodle({
  kind = "star",
  className = "",
  strokeWidth = 1.8,
  filled = false,
  stretch = false,
  style,
}: {
  kind?: DoodleKind;
  className?: string;
  strokeWidth?: number;
  filled?: boolean;
  /** stretch the svg to its box (for framing text) */
  stretch?: boolean;
  style?: CSSProperties;
}) {
  const wide =
    kind === "squiggle" || kind === "arrow" || kind === "underline";
  return (
    <svg
      viewBox={wide ? "0 0 28 24" : "0 0 24 24"}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      preserveAspectRatio={stretch ? "none" : "xMidYMid meet"}
      className={className}
      style={style}
      aria-hidden
    >
      <path
        d={DOODLE_PATHS[kind]}
        vectorEffect={stretch ? "non-scaling-stroke" : undefined}
      />
    </svg>
  );
}

/* ------------------------------ torn edge ------------------------------ */
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function TornEdge({
  fill,
  flip = false,
  className = "",
  height = 26,
  seed = 7,
}: {
  fill: string;
  flip?: boolean;
  className?: string;
  height?: number;
  seed?: number;
}) {
  const d = useMemo(() => {
    const rnd = mulberry32(seed);
    const pts: string[] = ["M0,0", "L1440,0"];
    for (let x = 1440; x >= -24; x -= 24) {
      const y = 3 + rnd() * (height - 6);
      pts.push(`L${Math.max(x, 0)},${y.toFixed(1)}`);
    }
    pts.push("Z");
    return pts.join(" ");
  }, [height, seed]);

  return (
    <svg
      aria-hidden
      className={`pointer-events-none absolute left-0 block w-full ${className}`}
      viewBox={`0 0 1440 ${height}`}
      preserveAspectRatio="none"
      style={flip ? { transform: "scaleY(-1)" } : undefined}
    >
      {/* inline style, not a fill attribute — var() doesn't resolve in SVG
          presentation attributes, and the fill follows the theme */}
      <path d={d} style={{ fill }} />
    </svg>
  );
}

/* ------------------------------ receipt zigzag ------------------------------ */
export function Zigzag({
  color = "rgb(var(--c-chalk))",
  className = "",
}: {
  color?: string;
  className?: string;
}) {
  const teeth: string[] = [];
  for (let x = 100; x > 0; x -= 2.5) {
    teeth.push(`L${x - 1.25} 10 L${x - 2.5} 4`);
  }
  return (
    <svg
      aria-hidden
      className={`pointer-events-none block h-2.5 w-full ${className}`}
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
    >
      <path d={`M0 0 H100 V4 ${teeth.join(" ")} Z`} style={{ fill: color }} />
    </svg>
  );
}

/* ------------------------------ cut-out art print ------------------------------ */
/** A small Matisse-style paper cut-out composition — pure SVG "collage art". */
export function CutoutArt({
  className = "",
  variant = 0,
}: {
  className?: string;
  variant?: 0 | 1;
}) {
  return (
    <svg viewBox="0 0 200 150" className={className} aria-hidden>
      <rect width="200" height="150" fill="#FFFDF7" />
      {variant === 0 ? (
        <>
          <path
            d="M28 122 C16 72 58 28 100 40 C142 52 152 92 130 122 Z"
            fill="#E4572E"
          />
          <circle cx="152" cy="44" r="22" fill="#F5B841" />
          <path
            d="M8 42 Q40 10 72 36 T132 24"
            stroke="#0E7C7B"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
          <rect
            x="118"
            y="88"
            width="42"
            height="42"
            rx="4"
            fill="#C22460"
            transform="rotate(-12 139 109)"
          />
          <circle cx="44" cy="116" r="10" fill="#4D7CFE" />
          <path
            d="M58 136 L182 136"
            stroke="#211D19"
            strokeWidth="2"
            strokeDasharray="1 7"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path d="M30 30 L90 24 L86 90 L34 96 Z" fill="#0E7C7B" />
          <circle cx="140" cy="110" r="30" fill="#F5B841" />
          <path
            d="M120 20 Q160 40 170 80"
            stroke="#E4572E"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
          />
          <rect x="30" y="100" width="52" height="30" rx="3" fill="#C22460" transform="rotate(8 56 115)" />
          <path
            d="M100 120 L180 120"
            stroke="#211D19"
            strokeWidth="2"
            strokeDasharray="1 7"
            strokeLinecap="round"
          />
          <circle cx="30" cy="30" r="7" fill="#4D7CFE" />
        </>
      )}
    </svg>
  );
}

/* ------------------------------ grain overlay ------------------------------ */
export const GrainOverlay = memo(function GrainOverlay() {
  return <div aria-hidden className="grain-overlay" />;
});
