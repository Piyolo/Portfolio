"use client";

import { useEffect, useState } from "react";

export type TypeLine = { prompt: string; output: string };

/**
 * Types out a sequence of prompt/output lines one character at a time,
 * like a terminal boot sequence. Returns the lines completed so far plus
 * the in-progress line, and a `done` flag once everything has typed out.
 * Respects prefers-reduced-motion by showing everything immediately.
 */
export function useTypewriter(lines: TypeLine[], speed = 18, startDelay = 300) {
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [phase, setPhase] = useState<"prompt" | "output">("prompt");
  const [started, setStarted] = useState(false);

  // Respect prefers-reduced-motion: skip the animation entirely and show
  // the full boot sequence immediately.
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reducedMotion) return;
    const t = setTimeout(() => setStarted(true), startDelay);
    return () => clearTimeout(t);
  }, [startDelay, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      setLineIndex(lines.length);
      return;
    }
    if (!started || lineIndex >= lines.length) return;
    const current = lines[lineIndex];
    const target = phase === "prompt" ? current.prompt : current.output;

    if (charIndex < target.length) {
      const t = setTimeout(() => setCharIndex((c) => c + 1), speed);
      return () => clearTimeout(t);
    }

    if (phase === "prompt") {
      const t = setTimeout(() => {
        setPhase("output");
        setCharIndex(0);
      }, 150);
      return () => clearTimeout(t);
    }

    const t = setTimeout(() => {
      setLineIndex((i) => i + 1);
      setPhase("prompt");
      setCharIndex(0);
    }, 250);
    return () => clearTimeout(t);
  }, [started, charIndex, phase, lineIndex, lines, speed, reducedMotion]);

  const completedLines = lines.slice(0, lineIndex);
  const current = lines[lineIndex];
  const currentPrompt = current ? (phase === "prompt" ? current.prompt.slice(0, charIndex) : current.prompt) : "";
  const currentOutput = current && phase === "output" ? current.output.slice(0, charIndex) : "";
  const done = lineIndex >= lines.length;

  return { completedLines, currentPrompt, currentOutput, done, hasCurrent: !!current };
}
