"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { profile, education } from "@/lib/data";
import { ArrowUpRight, Star, MapPin } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      delay: 0.1 + i * 0.1,
      ease: [0.22, 0.61, 0.36, 1] as const,
    },
  }),
};

export default function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-b from-ink via-[#17101d] to-[#2a1030] px-6 pb-28 pt-36 lg:px-10 lg:pt-44"
    >
      {/* abstract accent shape, like the reference's corner loop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-16 hidden h-[420px] w-[420px] rounded-full border-[56px] border-gold/90 opacity-90 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-40 h-72 w-72 rounded-full bg-pink/25 blur-3xl lg:block"
      />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0}
              className="mb-6 inline-flex items-center gap-2 border border-line bg-white/5 px-4 py-2 text-xs uppercase tracking-widest text-paper/85"
            >
              <span className="h-2 w-2 rounded-full bg-gold" />
              Open to software engineering roles
            </motion.p>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={1}
              className="max-w-3xl text-5xl font-extrabold leading-[1.05] tracking-tight text-chalk sm:text-6xl lg:text-7xl"
            >
              Real systems.
              <br />
              <span className="mark-gold">Real users.</span>
              <br />
              Built to last.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={2}
              className="mt-7 max-w-xl text-lg leading-relaxed text-paper/75"
            >
              I&apos;m Piolo Mangilog — a software engineer working across{" "}
              <span className="font-semibold text-chalk">mobile</span>,{" "}
              <span className="font-semibold text-chalk">ML/computer vision</span>,
              and <span className="font-semibold text-chalk">full-stack</span>{" "}
              development. Cum Laude IT graduate shipping tools people rely on.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={3}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <a
                href="#work"
                className="group inline-flex items-center gap-2 rounded-full bg-pink px-8 py-4 text-sm font-bold uppercase tracking-wide text-chalk shadow-pink transition-all hover:-translate-y-0.5 hover:bg-pink-deep"
              >
                See my work
                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-8 py-4 text-sm font-bold uppercase tracking-wide text-chalk transition-colors hover:border-gold hover:text-gold"
              >
                Get in touch
              </a>
            </motion.div>

            {/* social proof strip, mirroring the reference's rating row */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={4}
              className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-paper/70"
            >
              <span className="flex items-center gap-2">
                <span className="flex text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={15} fill="currentColor" strokeWidth={0} />
                  ))}
                </span>
                <span className="font-semibold text-chalk">
                  {profile.stats[0].value} shipped systems
                </span>
              </span>
              <span>
                <span className="font-semibold text-chalk">{education.honor}</span>{" "}
                · {education.school.split("—")[0].trim()}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin size={14} /> {profile.location}
              </span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
            className="lg:col-span-4"
          >
            <div className="relative mx-auto max-w-xs lg:max-w-none">
              <div className="absolute -inset-3 rotate-3 border-2 border-gold/60" />
              <Image
                src={profile.photo}
                alt={profile.name}
                width={520}
                height={520}
                priority
                sizes="(max-width: 1024px) 320px, 520px"
                className="aspect-square w-full object-cover grayscale contrast-110"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
