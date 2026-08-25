"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Project } from "@/lib/data";
import { Github, ExternalLink, Download, Lock } from "lucide-react";

const statusStyle: Record<Project["status"], string> = {
  Deployed: "text-cyan border-cyan/40 bg-cyan/10",
  Prototype: "text-amber-300 border-amber-300/40 bg-amber-300/10",
  Recognized: "text-violet border-violet/40 bg-violet/10",
};

export default function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const ref = useRef<HTMLElement>(null);
  // Card-level 3D tilt + scroll parallax.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [36, -36]);

  return (
    <motion.article
      ref={ref}
      style={{ y }}
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: [0.21, 0.65, 0.35, 1] }}
      className={`group relative ${project.featured ? "md:col-span-2" : ""}`}
    >
      <div className="absolute -inset-px rounded-[1.75rem] bg-gradient-to-br from-cyan/50 via-transparent to-violet/50 opacity-0 blur transition-opacity duration-500 group-hover:opacity-40" />
      <div className="glass glass-hover relative h-full rounded-[1.75rem] p-7 flex flex-col">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h3 className="font-display text-2xl font-700 tracking-tight">
            {project.title}
          </h3>
          <span
            className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-widest ${statusStyle[project.status]}`}
          >
            {project.status}
          </span>
        </div>

        <p className="leading-relaxed text-muted mb-5">{project.tagline}</p>

        <ul className="space-y-2.5 mb-6">
          {project.bullets.map((b, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-ink/80">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-cyan to-violet" />
              {b}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 mb-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {project.stack.map((s, i) => (
                <span key={s} className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                    {s}
                  </span>
                  {i < project.stack.length - 1 && <span className="text-line">·</span>}
                </span>
              ))}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
              {project.period}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 glass rounded-full px-5 py-2.5 text-xs text-ink hover:border-cyan/50 hover:text-cyan transition-colors"
              >
                <Github size={14} /> Source
              </a>
            )}
            {project.demo?.url && (
              <a
                href={project.demo.url}
                download={project.demo.url.startsWith("/downloads/") || undefined}
                target={project.demo.url.startsWith("/downloads/") ? undefined : "_blank"}
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-5 py-2.5 text-xs font-medium text-bg hover:-translate-y-0.5 transition-transform"
              >
                {project.demo.url.startsWith("/downloads/") ? (
                  <Download size={14} />
                ) : (
                  <ExternalLink size={14} />
                )}
                {project.demo.label}
              </a>
            )}
            {!project.githubUrl && !project.demo?.url && project.unavailableNote && (
              <span className="inline-flex items-center gap-2 text-xs text-muted">
                <Lock size={13} /> {project.unavailableNote}
              </span>
            )}
          </div>

          {project.demoNote && (
            <p className="mt-3 font-mono text-[11px] text-amber-300/90">⚠ {project.demoNote}</p>
          )}
        </div>
      </div>
    </motion.article>
  );
}
