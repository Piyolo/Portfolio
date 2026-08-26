import { profile, education } from "@/lib/data";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";
import { GraduationCap, Target, MapPin, Mail, Check } from "lucide-react";

const facts = [
  { icon: MapPin, label: "Based in", value: profile.location },
  { icon: GraduationCap, label: "Education", value: `${education.degree} — ${education.honor}` },
  { icon: Target, label: "Focus", value: "Mobile · ML/CV · Full-Stack" },
  { icon: Mail, label: "Contact", value: profile.email },
];

export default function About() {
  return (
    <section id="about" className="bg-paper px-6 py-28 text-ink lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow
            label="About me"
            title="Software that earns its keep."
            mark="earns its keep."
            dark
          />
        </Reveal>

        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal delay={0.05}>
              <p className="text-xl leading-relaxed text-ink/85">
                {profile.summary}
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-6 leading-relaxed text-slate2">
                My work sits at the intersection of hardware, on-device machine
                learning, and practical software — a food delivery platform for
                my hometown, an object detection app for visually impaired
                users, a procurement system for a government office. I care
                about tools that hold up outside a demo: offline-first, fast on
                weak hardware, and usable by people who didn&apos;t ask to think
                about the tech underneath.
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <dl className="mt-10 grid gap-px border border-line-dark bg-line-dark sm:grid-cols-2">
                {facts.map((f) => (
                  <div key={f.label} className="bg-paper p-5">
                    <dt className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-pink">
                      <f.icon size={13} /> {f.label}
                    </dt>
                    <dd className="text-sm font-medium leading-snug">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.15} className="lg:col-span-5">
            <div className="border-l-4 border-gold bg-ink p-8 text-paper">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold mb-5">
                Dean&apos;s lister
              </p>
              <ul className="space-y-3.5">
                {education.deansList.map((d) => (
                  <li key={d} className="flex items-center gap-3 text-sm">
                    <Check size={15} className="shrink-0 text-gold" />
                    <span className="text-paper/85">Dean&apos;s List — {d}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 border-t border-line pt-6">
                <p className="text-sm font-semibold text-chalk">{education.degree}</p>
                <p className="mt-1 text-xs text-paper/60">
                  {education.school} · {education.period}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
