"use client";

import { motion } from "framer-motion";
import { profile } from "@/lib/data";
import { useTypewriter, TypeLine } from "@/lib/useTypewriter";
import { ArrowDown, Github, Linkedin, Mail } from "lucide-react";

const bootLines: TypeLine[] = [
  { prompt: "whoami", output: profile.name },
  { prompt: "cat role.txt", output: profile.role },
  { prompt: "status --check", output: "open to work" },
];

export default function Hero() {
  const { completedLines, currentPrompt, currentOutput, done, hasCurrent } = useTypewriter(bootLines, 22, 400);

  return (
    <section id="top" className="relative flex min-h-screen flex-col justify-center px-6 pt-24 pb-16">
      <div className="mx-auto w-full max-w-6xl">
        <div className="term-window">
          <div className="term-titlebar">
            <span className="term-dot bg-[#FF5F56]" />
            <span className="term-dot bg-[#FFBD2E]" />
            <span className="term-dot bg-[#27C93F]" />
            <span className="ml-2 font-mono text-[11px] text-muted">piolo@portfolio: ~</span>
          </div>

          <div className="p-6 sm:p-10 min-h-[280px]">
            {completedLines.map((l, i) => (
              <div key={i} className="mb-3">
                <p className="font-mono text-sm text-muted">
                  <span className="text-mint">$</span> {l.prompt}
                </p>
                <p className="font-mono text-lg text-ink sm:text-xl mt-1">{l.output}</p>
              </div>
            ))}

            {hasCurrent && (
              <div className="mb-3">
                <p className="font-mono text-sm text-muted">
                  <span className="text-mint">$</span> {currentPrompt}
                  {!currentOutput && <span className="animate-blink text-mint">▍</span>}
                </p>
                {currentOutput && (
                  <p className="font-mono text-lg text-ink sm:text-xl mt-1">
                    {currentOutput}
                    <span className="animate-blink text-mint">▍</span>
                  </p>
                )}
              </div>
            )}

            {done && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                  {profile.summary}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href="#work"
                    className="bg-mint px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-bg transition-transform hover:-translate-y-0.5"
                  >
                    ./view-work
                  </a>
                  <a
                    href="#contact"
                    className="border border-line px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-ink transition-colors hover:border-mint hover:text-mint"
                  >
                    ./contact
                  </a>
                  <div className="flex items-center gap-4 pl-2 text-muted">
                    <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="hover:text-mint transition-colors">
                      <Github size={17} />
                    </a>
                    <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hover:text-mint transition-colors">
                      <Linkedin size={17} />
                    </a>
                    <a href={`mailto:${profile.email}`} aria-label="Email" className="hover:text-mint transition-colors">
                      <Mail size={17} />
                    </a>
                  </div>
                </div>

                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-5 max-w-md">
                  {profile.stats.map((s) => (
                    <div key={s.label}>
                      <div className="font-mono text-xl font-700 text-mint sm:text-2xl">{s.value}</div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-muted mt-1">
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {done && (
          <motion.a
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            href="#about"
            className="mt-8 flex justify-center text-muted hover:text-mint transition-colors"
            aria-label="Scroll to about section"
          >
            <ArrowDown size={18} className="animate-bounce" />
          </motion.a>
        )}
      </div>
    </section>
  );
}
