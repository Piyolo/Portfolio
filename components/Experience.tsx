import { experience, certifications } from "@/lib/data";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";
import { Award } from "lucide-react";

export default function Experience() {
  return (
    <section id="experience" className="bg-paper px-6 py-28 text-ink lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Reveal flip>
          <Eyebrow
            label="Experience"
            title="Where I've put this to work."
            mark="to work."
            dark
          />
        </Reveal>

        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {experience.map((e) => (
              <Reveal key={e.role}>
                <div className="border-l-4 border-pink bg-chalk p-8 shadow-card-light lg:p-10">
                  <p className="font-mono text-xs uppercase tracking-[0.25em] text-pink">
                    {e.period}
                  </p>
                  <h3 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    {e.role}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-slate2">{e.org}</p>
                  <ul className="mt-7 space-y-4">
                    {e.bullets.map((b, i) => (
                      <li key={i} className="flex gap-3.5 leading-relaxed text-ink/85">
                        <span className="mt-2.5 h-1 w-4 shrink-0 bg-gold" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.12} className="lg:col-span-4">
            <div className="border border-line-dark bg-chalk p-8 shadow-card-light">
              <p className="mb-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-pink">
                <Award size={14} /> Certifications
              </p>
              <ul className="space-y-4">
                {certifications.map((c) => (
                  <li key={c} className="border-b border-line-dark pb-4 text-sm font-medium last:border-0 last:pb-0">
                    {c}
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
