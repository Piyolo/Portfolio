import { capabilities } from "@/lib/data";
import Eyebrow from "../Eyebrow";
import Reveal from "../Reveal";
import { Doodle, TornEdge } from "../collage/CollageKit";
import { Layers, Smartphone, Workflow } from "lucide-react";
import PaperPortrait from "./PaperPortrait";

const ICONS = {
  workflow: Workflow,
  smartphone: Smartphone,
  layers: Layers,
} as const;

const ROTATIONS = [-0.6, 0.5, -0.4];

export default function WhatIDo() {
  return (
    <section id="what-i-do" className="relative bg-kraft/90 px-6 py-28 lg:px-10">
      <TornEdge fill="rgb(var(--c-kraft))" className="-top-6 h-6 w-full" />
      <div className="dot-grid-faint pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow
            label="What I do"
            title="Three things I keep getting asked for."
            mark="asked for."
            accent="#0E7C7B"
          />
        </Reveal>

        <div className="mt-14 grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* the paper-cut portrait — the playful photo, not the professional one */}
          <Reveal delay={0.05} className="lg:col-span-5">
            <div className="mx-auto w-full max-w-[380px] lg:sticky lg:top-28">
              <PaperPortrait />
              <p className="mt-6 -rotate-1 text-center font-hand text-xl leading-snug text-ink/55">
                cut up, rearranged, still the same guy
              </p>
            </div>
          </Reveal>

          {/* the three capabilities */}
          <div className="lg:col-span-7">
            <div className="space-y-8">
              {capabilities.map((c, i) => {
                const Icon = ICONS[c.icon];
                return (
                  <Reveal key={c.key} delay={0.06 + i * 0.06}>
                    <article
                      className="relative rotate-[var(--r)] border border-line bg-chalk p-6 pt-7 shadow-card-light transition-transform duration-300 hover:-translate-y-1 hover:shadow-card sm:p-7 sm:pt-8"
                      style={{ "--r": `${ROTATIONS[i % ROTATIONS.length]}deg` } as React.CSSProperties}
                    >
                      <div className="flex items-start gap-5">
                        <div className="flex flex-col items-center gap-3">
                          <span className="font-display text-4xl leading-none text-ink/15">
                            {c.num}
                          </span>
                          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-coral/25 bg-coral/10 text-coral">
                            <Icon size={18} aria-hidden="true" />
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-xl tracking-tight text-ink sm:text-2xl">
                            {c.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-ink/75">{c.blurb}</p>
                          <ul className="mt-4 space-y-2">
                            {c.proof.map((p) => (
                              <li
                                key={p}
                                className="flex gap-2.5 text-sm leading-snug text-ink/80"
                              >
                                <Doodle
                                  kind="sparkle"
                                  filled
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mustard"
                                />
                                {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
