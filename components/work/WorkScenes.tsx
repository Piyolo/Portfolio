"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent, type MotionValue } from "framer-motion";
import { ExternalLink, Github, Lock } from "lucide-react";
import { projects } from "@/lib/data";
import { workSlugs, accentBySlug, type WorkSlug } from "@/lib/work";
import { IbajayTheater } from "../showcase/IbajayShowcase";
import ProjectVisual from "./ProjectVisual";

const N = workSlugs.length;
const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p])) as Record<WorkSlug, (typeof projects)[number]>;

/** One panel of the horizontal conveyor — slides through as you scroll. */
function Scene({
  slug,
  index,
  progress,
  mobile,
  active,
}: {
  slug: WorkSlug;
  index: number;
  progress: MotionValue<number>;
  mobile: boolean;
  active: boolean;
}) {
  const project = bySlug[slug];
  const accent = accentBySlug[slug];
  const center = index / (N - 1); // scroll progress at which this panel is centered
  const isTheater = slug === "ibajay-delivery";

  // copy fades in while the panel is near center
  const copyO = useTransform(
    progress,
    [center - 0.55 / N, center - 0.28 / N, center + 0.28 / N, center + 0.55 / N],
    [0, 1, 1, 0]
  );
  const copyY = useTransform(progress, [center - 0.5 / N, center], [34, 0]);
  // visual parallax — moves slower than the strip for depth
  const visX = useTransform(progress, (v) => (center - v) * (mobile ? 90 : 240));
  const visRotY = useTransform(progress, (v) => (center - v) * (mobile ? 8 : 22));

  return (
    <div
      className="relative h-full w-screen shrink-0 px-8 lg:px-24"
      style={{
        pointerEvents: active ? "auto" : "none",
        zIndex: active ? 20 : 10,
      }}
    >
      <div className="mx-auto grid h-full max-w-7xl items-center gap-10 lg:grid-cols-12">
        {/* copy — compact for the theater scene so both fit the viewport */}
        <motion.div
          style={{ opacity: copyO, y: copyY }}
          className={`relative z-10 ${isTheater ? "lg:col-span-4" : "lg:col-span-5"}`}
        >
            <p className="font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color: accent }}>
              {project.period} · {project.status}
            </p>
            <h3 className={`mt-3 font-extrabold leading-[1.04] tracking-tight text-chalk ${isTheater ? "text-3xl" : "text-4xl sm:text-5xl"}`}>
              {project.title}
            </h3>
            <p className={`mt-4 max-w-md leading-relaxed text-paper/70 ${isTheater ? "text-sm" : ""}`}>{project.tagline}</p>

            {!isTheater && (
            <ul className="mt-6 space-y-3">
              {project.bullets.slice(0, 3).map((b) => (
                <li key={b.slice(0, 24)} className="flex gap-3 text-sm leading-relaxed text-paper/75">
                  <span className="mt-2 h-1 w-4 shrink-0" style={{ backgroundColor: accent }} />
                  {b}
                </li>
              ))}
            </ul>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              {project.stack.map((st) => (
                <span key={st} className="border border-line px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-paper/55">
                  {st}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wide transition-transform hover:-translate-y-0.5"
                  style={{ backgroundColor: accent, color: "#0b0b0f" }}
                >
                  <Github size={14} /> Source
                </a>
              ) : null}
              {project.demo?.url ? (
                <a
                  href={project.demo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold uppercase tracking-wide transition-colors"
                  style={{ borderColor: `${accent}80`, color: accent }}
                >
                  <ExternalLink size={14} /> {project.demo.label}
                </a>
              ) : null}
              {!project.githubUrl && !project.demo?.url && project.unavailableNote && (
                <span className="inline-flex items-center gap-2 text-xs text-smoke">
                  <Lock size={13} /> {project.unavailableNote}
                </span>
              )}
            </div>
            {project.demoNote && (
              <p className="mt-3 max-w-md font-mono text-[10px] text-gold/80">⚠ {project.demoNote}</p>
            )}
        </motion.div>

        {/* visual — parallax layer */}
        <motion.div
          style={{ x: visX, rotateY: visRotY, transformStyle: "preserve-3d" }}
          className={`relative z-10 ${isTheater ? "mx-auto w-full max-w-4xl lg:col-span-8" : "h-[60vh] lg:col-span-7"}`}
        >
          {isTheater ? (
            <IbajayTheater compact />
          ) : (
            <ProjectVisual slug={slug} p={progress} center={center} mobile={mobile} />
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default function WorkScenes() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [mobile, setMobile] = useState(false);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });

  useEffect(() => {
    setMobile(window.innerWidth < 768);
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(N - 1, Math.max(0, Math.round(v * (N - 1)))));
  });

  const accent = accentBySlug[workSlugs[active]];
  const stripX = useTransform(scrollYProgress, [0, 1], ["0vw", `${-(N - 1) * 100}vw`]);

  return (
    <section id="work" ref={containerRef} className="relative z-10" style={{ height: `${N * 130}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden bg-[radial-gradient(ellipse_at_center,rgba(11,11,15,0.18)_0%,rgba(11,11,15,0.85)_80%)]">
        {/* header rail */}
        <div className="flex items-center justify-between px-6 pt-24 lg:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-gold">Selected work — keep scrolling, it slides</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color: accent }}>
            0{active + 1} / 0{N} — {bySlug[workSlugs[active]].title.split(" — ")[0].split(" | ")[0]}
          </p>
        </div>

        {/* horizontal conveyor */}
        <div className="relative flex-1 overflow-hidden" style={{ perspective: 1600 }}>
          <motion.div style={{ x: stripX }} className="flex h-full w-max items-stretch">
            {workSlugs.map((slug, i) => (
              <Scene key={slug} slug={slug} index={i} progress={scrollYProgress} mobile={mobile} active={i === active} />
            ))}
          </motion.div>
        </div>

        {/* progress rail */}
        <div className="flex items-center gap-4 px-6 pb-8 lg:px-10">
          <div className="flex flex-1 gap-1.5">
            {workSlugs.map((slug, i) => (
              <span
                key={slug}
                className="h-1 flex-1 rounded-full transition-colors duration-500"
                style={{ backgroundColor: i === active ? accentBySlug[slug] : "rgba(255,255,255,0.12)" }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
