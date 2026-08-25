"use client";

import { motion } from "framer-motion";
import { Project } from "@/lib/data";
import { Github, ExternalLink, Download, Lock } from "lucide-react";
import Reveal from "./Reveal";

const statusBadge: Record<Project["status"], string> = {
  Deployed: "bg-gold text-ink",
  "In Progress": "border border-pink text-pink",
  Prototype: "border border-line text-paper/80",
  Recognized: "border border-line text-paper/80",
};

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Reveal className="h-full">
      <article className="group flex h-full flex-col bg-coal transition-colors duration-300 hover:bg-[#181822]">
        {/* card header strip */}
        <div className="flex items-center justify-between gap-4 border-b border-line px-7 pt-6 pb-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-paper/50">
            {project.period}
          </span>
          <span
            className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest ${statusBadge[project.status]}`}
          >
            {project.status}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-7">
          <h3 className="text-2xl font-extrabold tracking-tight text-chalk transition-colors group-hover:text-gold">
            {project.title}
          </h3>
          <p className="mt-2 leading-relaxed text-smoke">{project.tagline}</p>

          <ul className="mt-5 space-y-2.5">
            {project.bullets.map((b, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-paper/75">
                <span className="mt-2 h-1 w-4 shrink-0 bg-pink" />
                {b}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-7">
            <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-4">
              {project.stack.map((s, i) => (
                <span key={s} className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-paper/45">
                    {s}
                  </span>
                  {i < project.stack.length - 1 && <span className="text-line">·</span>}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-line px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-chalk transition-colors hover:border-gold hover:text-gold"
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
                  className="inline-flex items-center gap-2 bg-pink px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-chalk shadow-pink transition-all hover:-translate-y-0.5 hover:bg-pink-deep"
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
                <span className="inline-flex items-center gap-2 text-xs text-smoke">
                  <Lock size={13} /> {project.unavailableNote}
                </span>
              )}
            </div>

            {project.demoNote && (
              <p className="mt-3 font-mono text-[11px] text-gold/90">⚠ {project.demoNote}</p>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  );
}
