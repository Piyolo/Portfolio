import { experience, certifications } from "@/lib/data";
import Reveal from "../Reveal";
import Eyebrow from "../Eyebrow";
import { Doodle, Tape, Pin, TornEdge } from "../collage/CollageKit";
import { Award } from "lucide-react";
import Image from "next/image";
import { Polaroid } from "../collage/CollageKit";
import StampZone from "../toy/StampZone";

const tapeColors = ["#E4572E", "#0E7C7B"];

export default function Experience() {
  return (
    <section id="experience" className="relative bg-chalk/90 px-6 py-28 text-ink lg:px-10">
      <TornEdge fill="rgb(var(--c-chalk))" className="-top-6 h-6 w-full" />
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <StampZone text="CUM LAUDE" color="#C7431F">
            <Eyebrow
              label="Experience"
              title="Where I've put this to work."
              mark="to work."
              accent="#F5B841"
            />
          </StampZone>
        </Reveal>

        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {experience.map((e, i) => (
              <Reveal key={e.role}>
                <div
                  className="relative rotate-[var(--r)] mb-8 bg-paper p-8 pt-10 shadow-card-light transition-shadow hover:-translate-y-1 hover:shadow-card"
                  style={{ "--r": `${i === 0 ? -0.6 : 0.6}deg` } as React.CSSProperties}
                >
                  <Tape
                    color={tapeColors[i % tapeColors.length]}
                    pattern={i % 2 ? "grid" : "stripes"}
                    rotate={i === 0 ? -4 : 3}
                    className="-top-3.5 left-10"
                    centered={false}
                  />
                  <Pin color={tapeColors[i % tapeColors.length]} className="right-8 top-0" />
                  <p className="font-mono text-xs uppercase tracking-[0.25em] text-coral-ink">
                    {e.period}
                  </p>
                  <h3 className="mt-2 font-display text-2xl tracking-tight sm:text-3xl">
                    {e.role}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-slate2">{e.org}</p>
                  <ul className="mt-7 space-y-4">
                    {e.bullets.map((b) => (
                      <li key={b.slice(0, 30)} className="flex gap-3.5 leading-relaxed text-ink/85">
                        <Doodle kind="sparkle" filled className="mt-1 h-3.5 w-3.5 shrink-0 text-mustard" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  {e.org.includes("DOST Aklan") && (
                    <div className="mt-12 grid grid-cols-2 gap-6">
                      <Polaroid
                        rotate={-1.5}
                        tapeColor="#0E7C7B"
                        caption="the DOST office, mid-orientation"
                        mediaClassName="aspect-[4/3]"
                        className="w-full aspect-[4/3]"
                      >
                        <Image
                          src="/photos/experience-dost-office.jpg"
                          alt="DOST Aklan office during orientation"
                          fill
                          sizes="(min-width: 1024px) 600px, 92vw"
                          className="object-cover"
                        />
                      </Polaroid>
                      <Polaroid
                        rotate={2.5}
                        tapeColor="#F5B841"
                        caption="the team"
                        mediaClassName="aspect-[4/3]"
                        className="w-full aspect-[4/3] -mt-10 ml-auto sm:-mt-12 sm:ml-0 lg:ml-auto"
                      >
                        <Image
                          src="/photos/experience-dost-team.jpg"
                          alt="The DOST Aklan team"
                          fill
                          sizes="(min-width: 1024px) 400px, 92vw"
                          className="object-cover"
                        />
                      </Polaroid>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.12} className="lg:col-span-4">
            <div className="relative rotate-1 border-2 border-dashed border-ink/25 bg-kraft p-7 pt-9 shadow-card-light">
              <Tape color="#C22460" pattern="dots" rotate={-3} className="-top-3.5 left-1/3" centered={false} />
              <p className="mb-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-ink/70">
                <Award size={14} className="text-coral" /> Certifications
              </p>
              <ul className="space-y-4">
                {certifications.map((c) => (
                  <li
                    key={c}
                    className="relative border-b border-dashed border-ink/20 pb-4 text-sm font-medium last:border-0 last:pb-0"
                  >
                    <span className="absolute -left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-dashed border-ink/25 bg-chalk" />
                    <span className="pl-4">{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
