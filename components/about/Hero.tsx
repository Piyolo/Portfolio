"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { profile, education } from "@/lib/data";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import { Doodle, Sticker, Tape, Zigzag } from "../collage/CollageKit";
import { useTypewriter, type TypeLine } from "@/lib/useTypewriter";
import { ROUTES } from "@/lib/routes";
import PaperBreeze from "../toy/PaperBreeze";
import CutoutHeadline from "./CutoutHeadline";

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

const RECEIPT: TypeLine[] = [
  { prompt: "$ whoami", output: "piolo v. mangilog" },
  { prompt: "$ cat focus.txt", output: "agentic ai · automation · full-stack" },
  { prompt: "$ ls shipped/", output: "7 systems shipped" },
];

/** A typed "receipt of interest" — collage scrap in the hero. */
function Receipt() {
  const { completedLines, currentPrompt, currentOutput, hasCurrent } =
    useTypewriter(RECEIPT, 22, 700);
  return (
    <div className="relative rotate-[2.5deg] bg-chalk px-5 pb-0 pt-6 shadow-card">
      <Tape
        color="#4D7CFE"
        pattern="dots"
        rotate={-8}
        className="-top-4 left-6"
        centered={false}
      />
      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.3em] text-ink/70">
        receipt of interest
      </p>
      <div className="font-mono text-[11px] leading-relaxed text-ink/80">
        {completedLines.map((l, i) => (
          <p key={i}>
            <span className="font-bold text-teal">{l.prompt}</span>
            <br />
            <span className="pl-3 text-ink/70">{l.output}</span>
          </p>
        ))}
        {hasCurrent && (
          <p>
            <span className="font-bold text-teal">{currentPrompt}</span>
            <span className="anim-pulse">▋</span>
            {currentOutput && (
              <>
                <br />
                <span className="pl-3 text-ink/70">{currentOutput}</span>
                <span className="anim-pulse">▋</span>
              </>
            )}
          </p>
        )}
      </div>
      <Zigzag color="rgb(var(--c-chalk))" className="-mb-px" />
    </div>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const ringY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const glowY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);
  const headScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative overflow-hidden bg-paper px-6 pb-28 pt-32 lg:px-10 lg:pt-36"
    >
      {/* craft-table textures + floating cut-paper shapes */}
      <div className="dot-grid-faint pointer-events-none absolute inset-0" />
      {/* loose paper offcuts — the cursor is a gust of wind */}
      <div className="absolute inset-0 z-[1]">
        <PaperBreeze />
      </div>
      <motion.div
        aria-hidden
        style={{ y: ringY, rotate: ringRotate }}
        className="pointer-events-none absolute -right-28 top-14 hidden h-[420px] w-[420px] lg:block"
      >
        <Doodle kind="circle" stretch className="h-full w-full text-mustard/25" strokeWidth={1.4} />
      </motion.div>
      <motion.div
        aria-hidden
        style={{ y: glowY }}
        className="pointer-events-none absolute -left-24 bottom-24 hidden lg:block"
      >
        <Doodle kind="squiggle" className="h-16 w-56 -rotate-6 text-coral/20" strokeWidth={2.4} />
      </motion.div>
      <motion.div
        aria-hidden
        style={{ y: ringY }}
        className="pointer-events-none absolute right-[8%] top-[52%] hidden h-24 w-24 lg:block"
      >
        <Doodle kind="star" filled className="anim-float h-full w-full text-teal/20" />
      </motion.div>
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 top-40 hidden h-44 w-56 rounded-[40%_60%_55%_45%/50%_45%_55%_50%] bg-berry/10 lg:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 bottom-32 hidden h-36 w-44 rounded-[55%_45%_40%_60%/45%_55%_45%_55%] bg-sky/10 lg:block"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <motion.div
          style={{ y: copyY, opacity: copyOpacity }}
          className="lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start lg:gap-x-12"
        >
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0}
            className="mb-8 lg:col-start-1 lg:row-start-1"
          >
            <Sticker color="#F5B841" textColor="#211D19" rotate={-1.5} className="px-4 py-2 text-[11px]">
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-ink align-middle" />
              Open to software engineering roles
            </Sticker>
          </motion.p>

          {/* Receipt of interest — the only copy of it now. On lg it lives in
              the right rail (in flow, so scrolling can't re-anchor it); below
              lg it sits above the headline instead of on top of it. */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.1 }}
            className="relative z-20 ml-auto mb-10 w-72 max-w-full rotate-[2.5deg] lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mb-0 lg:ml-0 lg:mt-2 lg:w-full"
          >
            <Receipt />
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
            style={{ scale: headScale }}
            className="lg:col-start-1 lg:row-start-2"
          >
            {/* container query keeps the cut-out lines inside whichever
                column they get — no clipped tiles, no rail collisions */}
            <div style={{ containerType: "inline-size" }}>
              <CutoutHeadline
                lines={["REAL SYSTEMS.", "REAL USERS.", "BUILT TO LAST."]}
                circleLine={1}
                className="font-display text-[clamp(2rem,9.4cqw,4.5rem)] leading-[1.16] tracking-tight text-ink"
              />
            </div>
            <p className="mt-4 hidden text-right font-hand text-xl text-ink/50 lg:block">
              psst — wave your cursor through the paper ↑
            </p>
          </motion.div>

          <div className="lg:col-start-1 lg:row-start-3">
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={4}
              className="mt-8 max-w-xl text-lg leading-relaxed text-ink/75"
            >
              I&apos;m Piolo Mangilog — an AI-native software engineer working across{" "}
              <span className="font-bold text-ink">agentic AI</span>,{" "}
              <span className="font-bold text-ink">automation</span>, and{" "}
              <span className="font-bold text-ink">full-stack</span> development.
              Cum Laude IT graduate shipping tools people rely on.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={5}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <Link
                href={ROUTES.work}
                className="group inline-flex items-center gap-2 bg-coral-deep px-8 py-4 font-mono text-sm font-bold uppercase tracking-widest text-[#FFFDF7] shadow-sticker transition-all hover:-translate-y-1 hover:bg-[#A9371A] hover:shadow-[0_5px_0_rgba(33,29,25,0.85)]"
              >
                See my work
                <ArrowUpRight
                  size={16}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
              <Link
                href={ROUTES.contact}
                className="inline-flex items-center gap-2 border-2 border-ink bg-chalk px-8 py-4 font-mono text-sm font-bold uppercase tracking-widest text-ink shadow-sticker transition-all hover:-translate-y-1 hover:bg-mustard hover:text-marker"
              >
                Get in touch
              </Link>
            </motion.div>

            {/* social proof — paper tags */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={6}
              className="mt-12 flex flex-wrap items-center gap-3"
            >
              <span className="inline-flex -rotate-1 items-center gap-2 border border-line bg-chalk px-4 py-2 text-sm text-ink/80 shadow-card-light">
                <span className="flex text-mustard" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                  ))}
                </span>
                <span className="font-bold text-ink">
                  {profile.stats[0].value} shipped systems
                </span>
              </span>
              <span className="inline-flex rotate-1 items-center gap-2 border border-line bg-chalk px-4 py-2 text-sm text-ink/80 shadow-card-light">
                <span className="font-bold text-ink">{education.honor}</span>
                <span className="text-ink/70">· {education.school.split("—")[0].trim()}</span>
              </span>
              <span className="inline-flex -rotate-[0.5deg] items-center gap-1.5 border border-line bg-chalk px-4 py-2 text-sm text-ink/80 shadow-card-light">
                <MapPin size={14} className="text-coral" aria-hidden="true" /> {profile.location}
              </span>
            </motion.div>
          </div>
        </motion.div>

        {/* the polaroid used to live here (top-right) but it overlapped the
            cut-out headline's last letter on lg screens — removed. */}
      </div>

      {/* scroll cue — desktop only */}
      <div className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 lg:flex">
        <span className="font-hand text-xl text-ink/60">scroll — the paper cut portrait is next</span>
        <Doodle kind="arrow" className="h-8 w-7 rotate-[115deg] text-coral" strokeWidth={2.2} />
      </div>
    </section>
  );
}
