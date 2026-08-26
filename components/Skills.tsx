"use client";

import { skills } from "@/lib/data";
import { skillIcons } from "@/lib/skillIcons";
import { Code2 } from "lucide-react";
import Eyebrow from "./Eyebrow";
import Reveal from "./Reveal";

function SkillRow({
  group,
  index,
}: {
  group: (typeof skills)[number];
  index: number;
}) {
  return (
    <Reveal delay={index * 0.04}>
      <div className="grid gap-4 border-t border-line py-8 md:grid-cols-12">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-gold md:col-span-3">
          {group.category}
        </p>
        <div className="flex flex-wrap gap-2.5 md:col-span-9">
          {group.items.map((skill) => {
            const Icon = skillIcons[skill] ?? Code2;
            return (
              <span
                key={skill}
                className="inline-flex cursor-default items-center gap-2 border border-line px-4 py-2 text-sm text-paper/85 transition-colors hover:border-gold/60 hover:text-chalk"
              >
                <Icon size={15} className="text-pink" />
                {skill}
              </span>
            );
          })}
        </div>
      </div>
    </Reveal>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="relative bg-ink/75 px-6 py-28 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Eyebrow label="Skills" title="The stack I reach for." mark="reach for." />
        <div>
          {skills.map((group, i) => (
            <SkillRow key={group.category} group={group} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
