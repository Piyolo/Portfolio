"use client";

import { motion } from "framer-motion";
import { Project } from "@/lib/data";
import { Github, ExternalLink, Download, Lock } from "lucide-react";

const statusColor: Record<Project["status"], string> = {
  Deployed: "text-mint border-mint/40",
  Prototype: "text-amber border-amber/40",
  Recognized: "text-amber border-amber/40",
};

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: (index % 2) * 0.08, ease: "easeOut" }}
      className={`term-window group ${project.featured ? "sm:col-span-2" : ""}`}
    >
      <div className="term-titlebar">
        <span className="term-dot bg-[#FF5F56]" />
        <span className="term-dot bg-[#FFBD2E]" />
        <span className="term-dot bg-[#27C93F]" />
        <span className="ml-2 font-mono text-[11px] text-muted">{project.slug}.md</span>
      </div>

      <div className="relative overflow-hidden p-6">
        {/* scan-line sweep on hover */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="h-8 w-full bg-gradient-to-b from-mint/10 to-transparent animate-scan" />
        </div>

        <div className="relative flex items-start justify-between gap-4 mb-3">
          <h3 className="font-mono text-xl font-700 tracking-tight text-ink">
            {project.title}
          </h3>
          <span
            className={`shrink-0 border px-2 py-1 font-mono text-[10px] uppercase tracking-widest ${statusColor[project.status]}`}
          >
            {project.status}
          </span>
        </div>

        <p className="relative text-sm leading-relaxed text-muted mb-5">{project.tagline}</p>

        <ul className="relative space-y-2 mb-6">
          {project.bullets.map((b, i) => (
            <li key={i} className="flex gap-2 text-sm leading-relaxed text-ink/80">
              <span className="mt-1 text-mint font-mono">›</span>
              {b}
            </li>
          ))}
        </ul>

        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 mb-5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {project.stack.map((s, i) => (
              <span key={s} className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted">{s}</span>
                {i < project.stack.length - 1 && <span className="text-line">·</span>}
              </span>
            ))}
          </div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
            {project.period}
          </span>
        </div>

        <div className="relative flex flex-wrap items-center gap-3">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-line px-4 py-2 font-mono text-xs text-ink hover:border-mint hover:text-mint transition-colors"
            >
              <Github size={14} /> git clone
            </a>
          )}
          {project.demo?.url && (
            <a
              href={project.demo.url}
              download={project.demo.url.startsWith("/downloads/") || undefined}
              target={project.demo.url.startsWith("/downloads/") ? undefined : "_blank"}
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-mint px-4 py-2 font-mono text-xs text-bg hover:-translate-y-0.5 transition-transform"
            >
              {project.demo.url.startsWith("/downloads/") ? <Download size={14} /> : <ExternalLink size={14} />}
              {project.demo.label}
            </a>
          )}
          {!project.githubUrl && !project.demo?.url && project.unavailableNote && (
            <span className="inline-flex items-center gap-2 font-mono text-[11px] text-muted">
              <Lock size={13} /> {project.unavailableNote}
            </span>
          )}
        </div>
        {project.demoNote && (
          <p className="relative mt-3 font-mono text-[11px] text-amber">⚠ {project.demoNote}</p>
        )}
      </div>
    </motion.article>
  );
}
