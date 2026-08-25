"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { profile } from "@/lib/data";
import { ArrowDown, Github, Linkedin, Mail, Sparkles } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.15 + i * 0.12, ease: [0.21, 0.65, 0.35, 1] as const },
  }),
};

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  // Content parallaxes away + fades as you scroll past the hero.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section
      id="top"
      ref={ref}
      className="relative flex min-h-screen flex-col justify-center px-6 pb-16"
    >
      <motion.div style={{ y, opacity }} className="mx-auto w-full max-w-5xl">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0}
          className="mb-6 inline-flex items-center gap-2 glass rounded-full px-4 py-2"
        >
          <Sparkles size={14} className="text-cyan" />
          <span className="font-mono text-xs text-muted">
            Available for software engineering roles
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={1}
          className="font-display text-5xl font-700 leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl"
        >
          Piolo Mangilog<span className="text-cyan">.</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={2}
          className="mt-4 font-display text-xl sm:text-3xl font-500 text-muted"
        >
          Building{" "}
          <span className="text-gradient font-700">mobile</span>,{" "}
          <span className="text-gradient font-700">ML/CV</span>, and{" "}
          <span className="text-gradient font-700">full-stack</span> systems
          people actually rely on.
        </motion.p>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={3}
          className="mt-6 max-w-xl text-base leading-relaxed text-muted"
        >
          Cum Laude IT graduate shipping enterprise systems, Android apps, and
          on-device machine learning — from government procurement workflows to
          an object-detection app for visually impaired users.
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={4}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <a
            href="#work"
            className="group inline-flex items-center gap-2 bg-gradient-to-r from-cyan to-violet px-7 py-3.5 rounded-full font-medium text-sm text-bg shadow-glow hover:-translate-y-0.5 transition-transform"
          >
            View my work
            <ArrowDown size={15} className="group-hover:translate-y-0.5 transition-transform" />
          </a>
          <a
            href="#contact"
            className="glass glass-hover inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm text-ink"
          >
            Get in touch
          </a>
          <div className="flex items-center gap-5 pl-2 text-muted">
            <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="hover:text-cyan transition-colors">
              <Github size={19} />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hover:text-cyan transition-colors">
              <Linkedin size={19} />
            </a>
            <a href={`mailto:${profile.email}`} aria-label="Email" className="hover:text-cyan transition-colors">
              <Mail size={19} />
            </a>
          </div>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={5}
          className="mt-16 grid max-w-lg grid-cols-3 gap-4"
        >
          {profile.stats.map((s, i) => (
            <motion.div
              key={s.label}
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, delay: i * 0.7, ease: "easeInOut" }}
              className="glass glass-hover rounded-2xl p-4"
            >
              <div className="font-display text-2xl font-700 text-gradient">{s.value}</div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted mt-1">
                {s.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      <motion.a
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        href="#about"
        aria-label="Scroll down"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted hover:text-cyan transition-colors"
      >
        <ArrowDown size={20} className="animate-bounce" />
      </motion.a>
    </section>
  );
}
