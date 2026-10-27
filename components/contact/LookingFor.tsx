"use client";

import { lookingFor } from "@/lib/data";
import Reveal from "../Reveal";
import Eyebrow from "../Eyebrow";
import { Doodle, Pin, Tape } from "../collage/CollageKit";

export default function LookingFor() {
  return (
    <section id="looking-for" className="relative bg-chalk/90 px-6 py-28 lg:px-10">
      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow label="Looking for" title="My next role, in short." mark="short." accent="#0E7C7B" />
        </Reveal>
      </div>

      <div className="relative mx-auto max-w-7xl">
        <Reveal delay={0.06}>
          <div className="grid gap-6 sm:grid-cols-3 lg:gap-10">
            {lookingFor.map((item, i) => (
              <article
                key={item.title}
                className="relative rotate-[var(--r)] border border-line bg-paper p-6 pt-8 shadow-card-light hover:border-coral hover:-translate-y-0.5 transition-all"
                style={{ "--r": `${[-1.2, 0.9, -0.6][i % 3]}deg` } as React.CSSProperties}
              >
                <Tape color="#E4572E" pattern="dots" rotate={-3} className="-top-4 left-10" centered={false} />
                <Pin color="#0E7C7B" className="left-1/2 top-0" />
                <h3 className="mb-2 font-display text-xl tracking-tight text-ink">{item.title}</h3>
                <p className="leading-relaxed text-ink/75">{item.detail}</p>
                <Doodle kind="sparkle" filled className="absolute -right-2 -top-2 h-4 w-4 text-mustard" />
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
