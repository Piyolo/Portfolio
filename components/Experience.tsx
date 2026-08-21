import { experience, education, certifications } from "@/lib/data";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";

export default function Experience() {
  return (
    <section id="experience" className="border-t border-line bg-surface/40">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
        <Reveal>
          <Eyebrow label="Experience" title="Where I've put this to work." />
        </Reveal>

        <div className="grid gap-8 md:grid-cols-5">
          <div className="md:col-span-3 space-y-8">
            {experience.map((e) => (
              <Reveal key={e.role} className="term-window">
                <div className="term-titlebar">
                  <span className="term-dot bg-[#FF5F56]" />
                  <span className="term-dot bg-[#FFBD2E]" />
                  <span className="term-dot bg-[#27C93F]" />
                  <span className="ml-2 font-mono text-[11px] text-muted">experience.log</span>
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                    <h3 className="font-mono text-lg font-700 text-ink">{e.role}</h3>
                    <span className="font-mono text-xs text-muted">{e.period}</span>
                  </div>
                  <p className="font-mono text-xs text-mint mb-5">{e.org}</p>
                  <ul className="space-y-2.5">
                    {e.bullets.map((b, i) => (
                      <li key={i} className="flex gap-2 text-sm leading-relaxed text-ink/80">
                        <span className="mt-1 text-amber font-mono">›</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="md:col-span-2 space-y-6">
            <Reveal delay={0.1} className="term-window">
              <div className="term-titlebar">
                <span className="term-dot bg-[#FF5F56]" />
                <span className="term-dot bg-[#FFBD2E]" />
                <span className="term-dot bg-[#27C93F]" />
                <span className="ml-2 font-mono text-[11px] text-muted">education.txt</span>
              </div>
              <div className="p-6">
                <p className="font-mono text-base font-700 text-ink leading-snug">
                  {education.degree}
                </p>
                <p className="font-mono text-xs text-mint mt-2">{education.honor}</p>
                <p className="text-sm text-muted mt-1">{education.school}</p>
                <p className="font-mono text-xs text-muted mt-1">{education.period}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {education.deansList.map((d) => (
                    <span
                      key={d}
                      className="border border-line px-2 py-1 font-mono text-[10px] text-muted"
                    >
                      dean&apos;s list · {d}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.2} className="term-window">
              <div className="term-titlebar">
                <span className="term-dot bg-[#FF5F56]" />
                <span className="term-dot bg-[#FFBD2E]" />
                <span className="term-dot bg-[#27C93F]" />
                <span className="ml-2 font-mono text-[11px] text-muted">certifications.txt</span>
              </div>
              <div className="p-6">
                <ul className="space-y-2.5">
                  {certifications.map((c) => (
                    <li key={c} className="flex gap-2 text-sm leading-relaxed text-ink/80">
                      <span className="mt-1 text-mint font-mono">›</span>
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
