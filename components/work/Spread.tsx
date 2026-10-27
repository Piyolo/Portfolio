"use client";

import { useMotionValue } from "framer-motion";
import { ExternalLink, Github, Lock } from "lucide-react";
import { projects } from "@/lib/data";
import { accentBySlug, scrapBySlug, type WorkSlug } from "@/lib/work";
import { Doodle, Polaroid, Sticker, Tape } from "../collage/CollageKit";
import ProjectVisual from "./ProjectVisual";
import { IbajayTheater } from "../showcase/IbajayShowcase";

const bySlug = Object.fromEntries(
  projects.map((p) => [p.slug, p]),
) as Record<WorkSlug, (typeof projects)[number]>;

/**
 * One project, as a full spread in the scrapbook.
 *
 * There is no scroll-progress motion value any more — the page scrolls
 * straight down — so the visual is given a constant progress value and
 * keeps its own composition.
 */
export default function Spread({
  slug,
  index,
  flipped,
}: {
  slug: WorkSlug;
  index: number;
  flipped: boolean;
}) {
  const project = bySlug[slug];
  const accent = accentBySlug[slug];
  const scrap = scrapBySlug[slug];
  const center = index / 5;
  const p = useMotionValue(center);
  const isTheater = slug === "ibajay-delivery";

  return (
    <article
      id={`spread-${slug}`}
      data-index={index}
      data-slug={slug}
      className="relative flex min-h-[92svh] items-center scroll-mt-24 py-16"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* ------------------------------ copy ------------------------------ */}
        <div className={`min-w-0 overflow-x-clip lg:col-span-5 ${flipped ? "lg:order-2" : "lg:order-1"}`}>
          <div className="flex flex-wrap items-center gap-3">
            <Sticker color={accent} rotate={-2}>
              {project.status}
            </Sticker>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-ink/65">
              {project.period}
            </p>
          </div>
          <h3 className="mt-4 font-display text-3xl leading-[1.04] tracking-tight text-ink sm:text-4xl lg:text-5xl">
            {project.title}
          </h3>
          <p className="mt-4 max-w-md leading-relaxed text-ink/75">{project.tagline}</p>

          {!isTheater && (
            <ul className="mt-4 space-y-2 sm:mt-6 sm:space-y-3">
              {project.bullets.slice(0, 3).map((b) => (
                <li
                  key={b.slice(0, 24)}
                  className="flex gap-3 text-sm leading-relaxed text-ink/80"
                >
                  <Doodle kind="sparkle" filled className="mt-1 h-3 w-3 shrink-0" style={{ color: accent }} />
                  {b}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap gap-2 sm:mt-6">
            {project.stack.map((st) => (
              <span
                key={st}
                className="border border-dashed border-ink/30 bg-chalk px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-ink/65"
              >
                {st}
              </span>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-6">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border-2 border-ink bg-chalk px-5 py-3 font-mono text-xs font-bold uppercase tracking-wide text-ink shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-ink hover:text-chalk"
              >
                <Github size={14} /> Source
              </a>
            ) : null}
            {project.demo?.url ? (
              <a
                href={project.demo.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wide shadow-sticker transition-all hover:-translate-y-0.5"
                style={{
                  backgroundColor: accent,
                  color: "#211D19",
                  border: "2px solid #FFFDF7",
                }}
              >
                <ExternalLink size={14} /> {project.demo.label}
              </a>
            ) : null}
            {!project.githubUrl && !project.demo?.url && project.unavailableNote && (
              <span className="inline-flex items-center gap-2 text-xs text-ink/60">
                <Lock size={13} /> {project.unavailableNote}
              </span>
            )}
          </div>
          {project.demoNote && (
            <p className="mt-3 max-w-md font-mono text-[10px] text-ink/65">{project.demoNote}</p>
          )}

          {/* margin note — handwritten annotation */}
          <div className="mt-6 hidden items-start gap-2 sm:flex">
            <Doodle kind="arrow" strokeWidth={2} className="mt-1 h-8 w-7 -scale-x-100 text-coral" />
            <p
              className="font-hand text-2xl leading-snug text-coral"
              style={{ transform: "rotate(-1.5deg)" }}
            >
              {scrap.note}
            </p>
          </div>
        </div>

        {/* ------------------------------ visual ------------------------------ */}
        <div className={`min-w-0 overflow-x-clip lg:col-span-7 ${flipped ? "lg:order-1" : "lg:order-2"}`}>
          <div className="relative">
            {isTheater ? (
              <div className="relative">
                <Tape color={scrap.tape} pattern="stripes" rotate={-3} className="-top-4 left-1/2" />
                <IbajayTheater compact />
              </div>
            ) : (
              <Polaroid
                caption={scrap.caption}
                tapeColor={scrap.tape}
                rotate={scrap.tilt}
                mediaClassName="max-w-full h-[30vh] sm:h-[38vh] lg:h-[56vh]"
                className="mx-auto w-full max-w-2xl transition-transform duration-500 hover:rotate-0"
              >
                <ProjectVisual slug={slug} p={p} center={center} mobile={false} />
              </Polaroid>
            )}
            <Doodle kind="star" filled className="absolute -left-3 -top-7 h-8 w-8 text-mustard" style={{ color: accent }} />
            <Doodle kind="circle" strokeWidth={1.8} className="absolute -bottom-7 -right-1 hidden h-20 w-20 text-ink/20 sm:block" />
            <Doodle kind="sparkle" filled className="absolute -right-5 top-1/3 hidden h-5 w-5 text-coral lg:block" />
          </div>
        </div>
      </div>
    </article>
  );
}
