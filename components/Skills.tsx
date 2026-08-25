"use client";

import { motion } from "framer-motion";
import { useRef } from "react";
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
    <Reveal delay={index * 0.05}>
      <div className="grid gap-4 border-t border-line py-8 md:grid-cols-12">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-gold md:col-span-3">
          {group.category}
        </p>
        <div className="flex flex-wrap gap-2.5 md:col-span-9">
          {group.items.map((skill, i) => {
            const Icon = skillIcons[skill] ?? Code2;
            return (
              <motion.span
                key={skill}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.03 }}
                whileHover={{ y: -3, borderColor: "rgba(255,216,77,0.6)" }}
                className="inline-flex cursor-default items-center gap-2 border border-line px-4 py-2 text-sm text-paper/85"
              >
                <Icon size={15} className="text-pink" />
                {skill}
              </motion.span>
            );
          })}
        </div>
      </div>
    </Reveal>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="bg-ink px-6 py-28 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Eyebrow label="Skills" title="The stack I" mark="reach for." />
        <div>
          {skills.map((group, i) => (
            <SkillRow key={group.category} group={group} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
