"use client";

import { motion } from "framer-motion";
import { skills } from "@/lib/data";
import { skillIcons } from "@/lib/skillIcons";
import { Code2 } from "lucide-react";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";

export default function Skills() {
  return (
    <section id="skills" className="border-t border-line bg-surface/40">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
        <Reveal>
          <Eyebrow label="Skills" title="The stack I reach for." />
        </Reveal>

        <div className="term-window">
          <div className="term-titlebar">
            <span className="term-dot bg-[#FF5F56]" />
            <span className="term-dot bg-[#FFBD2E]" />
            <span className="term-dot bg-[#27C93F]" />
            <span className="ml-2 font-mono text-[11px] text-muted">skills.json</span>
          </div>
          <div className="p-6 space-y-9">
            {skills.map((group, gi) => (
              <Reveal key={group.category} delay={gi * 0.06}>
                <p className="font-mono text-xs text-amber mb-4">&quot;{group.category}&quot;: [</p>
                <div className="grid grid-cols-3 gap-3 pl-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7">
                  {group.items.map((skill, i) => {
                    const Icon = skillIcons[skill] ?? Code2;
                    return (
                      <motion.div
                        key={skill}
                        initial={{ opacity: 0, y: 8 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.35, delay: gi * 0.05 + i * 0.025 }}
                        className="group flex aspect-square flex-col items-center justify-center gap-2 border border-line p-3 text-center hover:border-mint transition-colors"
                      >
                        <Icon
                          size={22}
                          className="shrink-0 text-ink/80 group-hover:text-mint transition-colors"
                        />
                        <span className="font-mono text-[10px] leading-tight text-muted group-hover:text-ink transition-colors">
                          {skill}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
                <p className="font-mono text-xs text-amber mt-4">]</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
