"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { skills } from "@/lib/data";
import { skillIcons } from "@/lib/skillIcons";
import { Code2 } from "lucide-react";
import Eyebrow from "./Eyebrow";

function SkillGroup({
  group,
  index,
}: {
  group: (typeof skills)[number];
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Each category row drifts sideways with scroll — alternating direction,
  // so the whole skills block feels like it's moving through the 3D field.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    [index % 2 === 0 ? -30 : 30, index % 2 === 0 ? 30 : -30]
  );

  return (
    <motion.div ref={ref} style={{ x }} className="mb-10 last:mb-0">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-violet mb-5">
        {group.category}
      </p>
      <div className="flex flex-wrap gap-3">
        {group.items.map((skill, i) => {
          const Icon = skillIcons[skill] ?? Code2;
          return (
            <motion.div
              key={skill}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.03 }}
              whileHover={{ y: -6, rotate: -2 }}
              className="glass glass-hover flex items-center gap-2.5 rounded-xl px-4 py-3"
            >
              <Icon size={18} className="shrink-0 text-cyan" />
              <span className="text-sm text-ink/90">{skill}</span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="relative py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <Eyebrow label="Skills" title="The stack I" accent="reach for." />
        <div>
          {skills.map((group, i) => (
            <SkillGroup key={group.category} group={group} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
