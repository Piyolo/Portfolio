"use client";

import { motion, useTransform, useScroll } from "framer-motion";
import { Doodle, type DoodleKind } from "./CollageKit";

/* =====================================================================
   ScrapField — a fixed "craft table" of floating paper scraps, doodles
   and tape strips drifting behind the page. Replaces the old 3D terrain
   with something much more on-theme: a collage artist's desk.
   ===================================================================== */

type Scrap = {
  kind: "rect" | "circle" | "ring" | "star" | "sparkle" | "squiggle" | "tape" | "photo";
  color: string;
  x: string;
  y: string;
  size: number;
  rotate: number;
  drift: number;
  dur: number;
  delay: number;
  opacity: number;
  mobile?: boolean;
};

const SCRAPS: Scrap[] = [
  { kind: "rect", color: "#F5B841", x: "6%", y: "10%", size: 92, rotate: -12, drift: 60, dur: 7, delay: 0, opacity: 0.5 },
  { kind: "circle", color: "#E4572E", x: "88%", y: "7%", size: 72, rotate: 0, drift: -80, dur: 8, delay: 1, opacity: 0.45 },
  { kind: "star", color: "#E4572E", x: "76%", y: "22%", size: 46, rotate: 10, drift: 90, dur: 6, delay: 0.5, opacity: 0.5 },
  { kind: "squiggle", color: "#0E7C7B", x: "11%", y: "36%", size: 110, rotate: -6, drift: -50, dur: 9, delay: 2, opacity: 0.4, mobile: true },
  { kind: "tape", color: "#C22460", x: "30%", y: "5%", size: 84, rotate: 24, drift: 40, dur: 7, delay: 1.4, opacity: 0.5 },
  { kind: "photo", color: "#4D7CFE", x: "91%", y: "47%", size: 78, rotate: 8, drift: -70, dur: 8, delay: 0.8, opacity: 0.55 },
  { kind: "rect", color: "#E4572E", x: "3%", y: "60%", size: 64, rotate: 14, drift: 80, dur: 6.5, delay: 2.2, opacity: 0.4 },
  { kind: "sparkle", color: "#F5B841", x: "67%", y: "56%", size: 38, rotate: -8, drift: -60, dur: 7.5, delay: 0.3, opacity: 0.55, mobile: true },
  { kind: "ring", color: "#0E7C7B", x: "21%", y: "77%", size: 58, rotate: 0, drift: 50, dur: 9, delay: 1.8, opacity: 0.45 },
  { kind: "squiggle", color: "#C22460", x: "83%", y: "79%", size: 92, rotate: 12, drift: -90, dur: 8.5, delay: 2.6, opacity: 0.4 },
  { kind: "circle", color: "#4D7CFE", x: "44%", y: "88%", size: 42, rotate: 0, drift: 45, dur: 7, delay: 3, opacity: 0.35 },
  { kind: "rect", color: "#0E7C7B", x: "57%", y: "2%", size: 58, rotate: -18, drift: -40, dur: 6, delay: 1.1, opacity: 0.35, mobile: true },
  { kind: "star", color: "#F5B841", x: "90%", y: "33%", size: 32, rotate: 20, drift: 65, dur: 5.5, delay: 0.6, opacity: 0.5, mobile: true },
  { kind: "tape", color: "#E4572E", x: "2%", y: "41%", size: 72, rotate: -30, drift: -55, dur: 8, delay: 2.9, opacity: 0.4, mobile: true },
];

function ScrapBody({ s }: { s: Scrap }) {
  const doodleKind: DoodleKind | null =
    s.kind === "star" ? "star" : s.kind === "sparkle" ? "sparkle" : s.kind === "squiggle" ? "squiggle" : null;

  if (doodleKind) {
    return (
      <Doodle
        kind={doodleKind}
        filled={doodleKind !== "squiggle"}
        strokeWidth={2}
        className="h-full w-full"
        style={{ color: s.color }}
      />
    );
  }

  if (s.kind === "tape") {
    return (
      <div
        className="h-[34%] w-full"
        style={{
          backgroundColor: `${s.color}4d`,
          backgroundImage: `repeating-linear-gradient(-48deg, ${s.color}70 0 6px, ${s.color}2e 6px 12px)`,
          clipPath: "polygon(3% 15%, 6% 0%, 94% 4%, 97% 15%, 100% 50%, 97% 85%, 94% 100%, 6% 96%, 3% 85%, 0% 50%)",
          boxShadow: "0 1px 3px rgba(33,29,25,0.18)",
        }}
      />
    );
  }

  if (s.kind === "photo") {
    return (
      <div className="flex h-full w-full flex-col border-[5px] border-[#FFFDF7] shadow-card-light" style={{ transform: "rotate(2deg)" }}>
        <div
          className="flex-1"
          style={{
            background: `linear-gradient(135deg, ${s.color} 0%, ${s.color}99 55%, ${s.color}55 100%)`,
          }}
        />
        <div className="h-[16%] bg-[#FFFDF7]" />
      </div>
    );
  }

  if (s.kind === "ring") {
    return (
      <div
        className="h-full w-full rounded-full"
        style={{ border: `4px solid ${s.color}99` }}
      />
    );
  }

  // rect / circle — cut paper
  return (
    <div
      className={`h-full w-full ${s.kind === "circle" ? "rounded-full" : "rounded-[4px]"}`}
      style={{
        backgroundColor: s.color,
        boxShadow: "0 6px 14px rgba(33,29,25,0.14)",
        opacity: 0.85,
      }}
    />
  );
}

function ScrapItem({ s }: { s: Scrap }) {
  const { scrollYProgress } = useScroll();
  const drift = useTransform(scrollYProgress, [0, 1], [0, s.drift]);

  return (
    <div
      aria-hidden
      className={`absolute ${s.mobile ? "" : "hidden md:block"}`}
      style={{ left: s.x, top: s.y, opacity: s.opacity }}
    >
      <motion.div style={{ y: drift }}>
        <div
          className="anim-bob"
          style={{
            width: s.size,
            height:
              s.kind === "rect" || s.kind === "photo" || s.kind === "tape"
                ? s.size * 0.72
                : s.size,
            "--r": `${s.rotate}deg`,
            "--dur": `${s.dur}s`,
            "--delay": `${s.delay}s`,
          } as React.CSSProperties}
        >
          <ScrapBody s={s} />
        </div>
      </motion.div>
    </div>
  );
}

export default function ScrapField() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {SCRAPS.map((s, i) => (
        <ScrapItem key={i} s={s} />
      ))}
    </div>
  );
}
