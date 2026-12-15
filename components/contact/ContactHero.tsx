"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { profile } from "@/lib/data";
import Reveal from "../Reveal";
import Eyebrow from "../Eyebrow";
import ResumeDownloads from "../ResumeDownloads";
import { Doodle, Sticker, Tape, Pin } from "../collage/CollageKit";

export default function ContactHero() {
  return (
    <section id="contact-hero" className="relative overflow-hidden bg-chalk/90 px-6 pb-24 pt-32 lg:px-10 lg:pt-40">
      <div className="dot-grid-faint pointer-events-none absolute inset-0" />
      <Doodle
        kind="circle"
        stretch
        strokeWidth={1.4}
        className="pointer-events-none absolute -right-24 top-10 hidden h-[380px] w-[380px] text-mustard/25 lg:block"
      />

      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <div className="mb-12 flex flex-col gap-4 border-2 border-ink bg-paper px-5 py-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-mustard text-marker shadow-sticker">
                <FileText size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-ink/55">
                  Résumé
                </p>
                <p className="font-display text-xl leading-tight text-ink">
                  Take the whole story with you.
                </p>
              </div>
            </div>
            <ResumeDownloads className="shrink-0" />
          </div>
        </Reveal>

        <div className="grid items-center gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <Eyebrow
                label="Contact"
                title="Let's make something worth keeping."
                mark="worth keeping."
                accent="#0E7C7B"
              />
            </Reveal>

            <Reveal delay={0.06}>
              <h1 className="font-display text-[clamp(2.75rem,7vw,5rem)] leading-[1.02] tracking-tight text-ink">
                Hi, I&apos;m <span className="mark-coral">{profile.firstName}.</span>
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/75 sm:text-xl">
                I build real systems that ship — food delivery for my hometown,
                on-device assistive tech, government procurement tools. Open to
                full-stack and mobile roles where the stakes are real.
              </p>
            </Reveal>
            <Reveal delay={0.14}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href={`mailto:${profile.email}`}
                  className="group inline-flex items-center gap-2 bg-coral-deep px-7 py-4 font-mono text-xs font-bold uppercase tracking-widest text-[#FFFDF7] shadow-sticker transition-all hover:-translate-y-1 hover:bg-[#A9371A]"
                >
                  <Mail size={15} aria-hidden="true" />
                  {profile.email}
                  <ArrowUpRight size={14} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-ink bg-chalk px-7 py-4 font-mono text-xs font-bold uppercase tracking-widest text-ink shadow-sticker transition-all hover:-translate-y-1 hover:bg-mustard hover:text-marker"
                >
                  linkedin <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </Reveal>
            <Reveal delay={0.18}>
              <p className="mt-8 inline-flex -rotate-1 items-center gap-2 border border-line bg-paper px-4 py-2 text-sm text-ink/75 shadow-card-light">
                <span className="anim-pulse h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                Available now · replies within a day
              </p>
            </Reveal>
          </div>

          {/* the postcard — a piece of mail you can almost pull off the page */}
          <motion.div
            initial={{ opacity: 0, y: 24, rotate: 6 }}
            animate={{ opacity: 1, y: 0, rotate: 2 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 0.61, 0.36, 1] }}
            className="relative mx-auto w-full max-w-md lg:col-span-5"
          >
            <div className="relative border border-ink/15 bg-paper p-6 shadow-card sm:p-7">
              <Tape color="#C22460" pattern="dots" rotate={-4} className="-top-4 left-8" centered={false} />
              <div className="flex items-start justify-between gap-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-ink/55">
                  postcard
                </p>
                {/* postage stamp */}
                <div className="relative -rotate-3 border-2 border-dashed border-ink/30 bg-chalk p-2">
                  <div className="flex h-16 w-14 flex-col items-center justify-center gap-1 bg-teal/10">
                    <Doodle kind="star" filled className="h-6 w-6 text-teal" />
                    <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-ink/60">
                      phil.
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-6 font-hand text-3xl leading-tight text-ink/85">
                wish you were here —
                <br />
                we&apos;d build something.
              </p>

              <div className="mt-6 space-y-2 border-t border-dashed border-ink/25 pt-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/45">
                  addressed to
                </p>
                <p className="font-hand text-2xl text-ink/80">your inbox, wherever that is</p>
                <p className="font-hand text-2xl text-ink/80">via ibajay, aklan, philippines</p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-dashed border-ink/25 pt-4">
                <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-ink/45">
                  no. 0417 · first class
                </span>
                <Doodle kind="heart" filled className="h-5 w-5 text-berry" />
              </div>
            </div>

            <Pin color="#E4572E" className="-bottom-2 left-8" />
            <Sticker color="#F5B841" textColor="#211D19" rotate={-6} className="absolute -bottom-6 right-2 z-20">
              open to work
            </Sticker>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
