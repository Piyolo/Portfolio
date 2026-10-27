"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import type { PersonalProject } from "@/lib/data";
import { useInView } from "@/lib/useInView";
import { Pin } from "../collage/CollageKit";

/** Narrow cards get a squarer frame so each row lands on one height. */
const ASPECTS = [
  "aspect-[16/10]",
  "aspect-[16/10] lg:aspect-[8/7]",
  "aspect-[16/10] lg:aspect-[8/7]",
  "aspect-[16/10]",
  "aspect-[16/10]",
  "aspect-[16/10]",
  "aspect-[16/10]",
];

/**
 * One side-project card: the corkboard chrome around a recorded preview.
 *
 * The video autoplays while its card is on screen and pauses the moment its
 * card leaves — seven webm files must never decode at once. Hover nudges the
 * playback rate up a quarter for a little extra life. Under reduced motion
 * there is no video element at all: the poster still renders, nothing moves.
 */
export default function ProjectCard({
  project,
  index,
}: {
  project: PersonalProject;
  index: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: "180px" });
  const reduced = useReducedMotion();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!inView) {
      video.pause();
      return;
    }
    try {
      const playing = video.play();
      // Some browsers reject autoplay; the poster stays up rather than a black frame.
      if (playing && typeof playing.catch === "function") playing.catch(() => {});
    } catch {
      // jsdom and very old engines throw synchronously — same story, same poster.
    }
  }, [inView]);

  const host = new URL(project.url).host;

  return (
    <div className="group relative">
      {/* red pushpin, half-buried in the top edge */}
      <Pin color="#d7263d" />

      <div className="bg-chalk p-2 pb-2.5 shadow-card ring-1 ring-ink/10">
        {/* browser chrome */}
        <div className="flex items-center gap-1.5 border-b border-ink/10 px-1.5 pb-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-coral" />
          <span className="h-1.5 w-1.5 rounded-full bg-mustard" />
          <span className="h-1.5 w-1.5 rounded-full bg-teal" />
          <span className="ml-1 truncate font-mono text-[9px] tracking-tight text-ink/40">
            {host}
          </span>
          <ArrowUpRight className="ml-auto h-3 w-3 shrink-0 text-ink/35 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
        </div>

        {/* recorded preview — plays while visible, paused the moment it is not */}
        <div
          ref={ref}
          className={`relative overflow-hidden bg-ink/5 ${ASPECTS[index]}`}
        >
          {reduced ? (
            <Image
              src={project.image}
              alt={`${project.name} — preview of the live site`}
              width={1280}
              height={800}
              sizes="(min-width: 1024px) 640px, (min-width: 640px) 45vw, 92vw"
              className="h-full w-full object-cover object-left-top"
            />
          ) : (
            <video
              data-testid="project-video"
              ref={videoRef}
              src={project.video}
              poster={project.image}
              muted
              loop
              playsInline
              autoPlay
              preload="metadata"
              className="h-full w-full object-cover object-left-top transition-transform duration-500 ease-out group-hover:scale-[1.025]"
            />
          )}

          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.name} — open live`}
            className="group/link absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-coral"
          >
            <span className="absolute bottom-2 right-2 inline-flex translate-y-1 items-center gap-1 border-2 border-ink bg-chalk px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-ink opacity-0 shadow-sticker transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-hover/link:bg-mustard group-hover/link:text-marker group-focus-visible/link:translate-y-0 group-focus-visible/link:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
              open live
              <ArrowUpRight size={11} aria-hidden="true" />
            </span>
          </a>
        </div>

        {/* caption — fixed floor keeps one- and two-line blurbs aligned */}
        <div className="min-h-[74px]">
          <div className="mt-2 flex items-baseline justify-between gap-2 px-1">
            <h3 className="font-display text-base leading-none text-ink sm:text-lg">
              {project.name}
            </h3>
            <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/45">
              {project.kicker}
            </span>
          </div>
          <p className="mt-1 px-1 font-hand text-lg leading-tight text-ink/60">
            {project.blurb}
          </p>
          <p className="mt-1 px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/35">
            {project.tags.join(" · ")}
          </p>
        </div>
      </div>
    </div>
  );
}
