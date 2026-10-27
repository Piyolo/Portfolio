"use client";

import { useEffect, useRef } from "react";

type Scrap = {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  w: number;
  h: number;
  color: string;
  back: string;
  shape: number;
  phase: number;
  flipSpeed: number;
};

const PALETTE: [string, string][] = [
  ["#F5B841", "#D89A28"],
  ["#E4572E", "#C7431F"],
  ["#0E7C7B", "#0A5F5E"],
  ["#C22460", "#9C1B4C"],
  ["#4D7CFE", "#3B63CC"],
  ["#FFFDF7", "#E4DCCB"],
];

const CURSOR_RADIUS = 150;
const CURSOR_FORCE = 2.6;

/**
 * PaperBreeze — loose paper offcuts resting on the hero. The cursor is a
 * gust of wind: scraps tumble away from it, flutter, then settle back where
 * they were. One canvas, one rAF, no React state per frame.
 */
export default function PaperBreeze({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let scraps: Scrap[] = [];
    let raf = 0;
    let running = false;
    let visible = true;
    let rect = canvas.getBoundingClientRect();
    const pointer = { x: -9999, y: -9999 };
    let time = 0;

    const build = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rect = bounds;

      const count = width < 640 ? 12 : 26;
      const cols = width < 640 ? 3 : 6;
      const rows = Math.ceil(count / cols);
      scraps = Array.from({ length: count }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const homeX = ((col + 0.15 + Math.random() * 0.7) / cols) * width;
        const homeY = ((row + 0.2 + Math.random() * 0.6) / rows) * height;
        const size = 9 + Math.random() * 15;
        const [color, back] = PALETTE[i % PALETTE.length];
        return {
          homeX,
          homeY,
          x: homeX,
          y: homeY,
          vx: 0,
          vy: 0,
          angle: Math.random() * Math.PI * 2,
          spin: 0,
          w: size,
          h: size * (0.55 + Math.random() * 0.6),
          color,
          back,
          shape: i % 3,
          phase: Math.random() * Math.PI * 2,
          flipSpeed: 1.2 + Math.random() * 1.8,
        };
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of scraps) {
        // the flutter: scraps turn edge-on as they tumble
        const flip = Math.sin(time * s.flipSpeed + s.phase);
        const squash = 0.35 + Math.abs(flip) * 0.65;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.scale(1, squash);
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = "#211D19";
        ctx.fillRect(-s.w / 2 + 2, -s.h / 2 + 3, s.w, s.h);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = flip < 0 ? s.back : s.color;
        ctx.beginPath();
        if (s.shape === 0) {
          ctx.rect(-s.w / 2, -s.h / 2, s.w, s.h);
        } else if (s.shape === 1) {
          ctx.moveTo(-s.w / 2, s.h / 2);
          ctx.lineTo(0, -s.h / 2);
          ctx.lineTo(s.w / 2, s.h / 2);
          ctx.closePath();
        } else {
          ctx.ellipse(0, 0, s.w / 2, s.h / 2, 0, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    const step = () => {
      time += 1 / 60;
      for (const s of scraps) {
        // spring home + a slow ambient sway
        s.vx += (s.homeX - s.x) * 0.012 + Math.sin(time * 0.6 + s.phase) * 0.02;
        s.vy += (s.homeY - s.y) * 0.012 + Math.cos(time * 0.5 + s.phase) * 0.02;

        const dx = s.x - pointer.x;
        const dy = s.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0.5 && distance < CURSOR_RADIUS) {
          const strength = (1 - distance / CURSOR_RADIUS) * CURSOR_FORCE;
          const ux = dx / distance;
          const uy = dy / distance;
          s.vx += ux * strength - uy * strength * 0.55;
          s.vy += uy * strength + ux * strength * 0.55;
          s.spin += (ux > 0 ? 1 : -1) * strength * 0.02;
        }

        s.vx *= 0.92;
        s.vy *= 0.92;
        s.spin *= 0.94;
        s.x += s.vx;
        s.y += s.vy;
        s.angle += s.spin + 0.002;
      }
      draw();
      if (running) raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onScroll = () => {
      rect = canvas.getBoundingClientRect();
    };
    const onResize = () => {
      build();
      draw();
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    build();
    draw();

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    observer.observe(canvas);

    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      start();
    }
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
