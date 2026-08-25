import { experience, education, certifications } from "@/lib/data";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";
import { Award } from "lucide-react";

export default function Experience() {
  return (
    <section id="experience" className="relative py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <Reveal>
          <Eyebrow
            label="Experience"
            title="Where I've put this"
            accent="to work."
          />
        </Reveal>

        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-3 space-y-8">
            {experience.map((e) => (
              <Reveal key={e.role}>
                <div className="glass glass-hover rounded-[1.75rem] p-7">
                  <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan mb-2">
                    {e.period}
                  </p>
                  <h3 className="font-display text-2xl font-700">{e.role}</h3>
                  <p className="text-sm text-violet mt-1 mb-6">{e.org}</p>
                  <ul className="space-y-3">
                    {e.bullets.map((b, i) => (
                      <li key={i} className="flex gap-3 leading-relaxed text-ink/80">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-cyan to-violet" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="md:col-span-2 space-y-8">
            <Reveal delay={0.08} parallax={24}>
              <div className="glass glass-hover rounded-[1.75rem] p-7">
                <h3 className="font-display text-lg font-700 leading-snug">
                  {education.degree}
                </h3>
                <p className="font-mono text-xs uppercase tracking-widest text-gradient mt-2 inline-block">
                  {education.honor}
                </p>
                <p className="mt-2 text-sm text-muted">{education.school}</p>
                <p className="font-mono text-xs text-muted mt-1">{education.period}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {education.deansList.map((d) => (
                    <span
                      key={d}
                      className="rounded-full border border-line px-3 py-1 font-mono text-[10px] text-muted"
                    >
                      Dean&apos;s list · {d}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.16} parallax={40}>
              <div className="glass glass-hover rounded-[1.75rem] p-7">
                <p className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-cyan">
                  <Award size={14} /> Certifications
                </p>
                <ul className="space-y-3">
                  {certifications.map((c) => (
                    <li key={c} className="flex gap-3 text-sm leading-relaxed text-ink/80">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-cyan to-violet" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
