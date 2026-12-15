import { profile, education } from "@/lib/data";
import Reveal from "../Reveal";
import Eyebrow from "../Eyebrow";
import { Doodle, Sticker, Tape, Pin } from "../collage/CollageKit";
import { GraduationCap, Target, MapPin, Mail } from "lucide-react";

const facts = [
  { icon: MapPin, label: "Based in", value: profile.location, tape: "#E4572E" },
  { icon: GraduationCap, label: "Education", value: `${education.degree} — ${education.honor}`, tape: "#F5B841" },
  { icon: Target, label: "Focus", value: "Agentic AI · Automation · Full-Stack", tape: "#0E7C7B" },
  { icon: Mail, label: "Contact", value: profile.email, tape: "#C22460" },
];

export default function AboutMe() {
  return (
    <div className="min-w-0">
      <Reveal delay={0.08}>
        <div className="relative">
          {/* "the short version" — flows above the summary instead of floating on top of the text */}
          <div className="mb-5 hidden items-center gap-2 -rotate-2 lg:flex">
            <p className="font-hand text-2xl text-coral">the short version</p>
            <Doodle kind="arrow" className="h-8 w-7 rotate-[118deg] text-coral" strokeWidth={2} />
          </div>
          <p className="text-xl leading-relaxed text-ink/85">
            {profile.summary}
          </p>
        </div>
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
        <dl className="mt-12 grid gap-6 sm:grid-cols-2">
          {facts.map((f, i) => (
            <div
              key={f.label}
              className="relative rotate-[var(--r)] border border-line bg-paper p-5 pt-6 shadow-card-light transition-transform duration-300 hover:-translate-y-1"
              style={{ "--r": `${(i % 2 === 0 ? -1 : 1) * 0.8}deg` } as React.CSSProperties}
            >
              <Tape
                color={f.tape}
                pattern={i % 2 ? "dots" : "stripes"}
                rotate={i % 2 ? 4 : -5}
                className="-top-3 left-8"
                centered={false}
              />
              <dt className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-coral-ink">
                <f.icon size={13} aria-hidden="true" /> {f.label}
              </dt>
              <dd className="text-sm font-medium leading-snug">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <Reveal delay={0.15}>
        <div className="relative mt-12 max-w-md rotate-1 bg-kraft p-7 pt-10 shadow-card">
          <Tape color="#C22460" pattern="dots" rotate={-3} className="-top-4 left-10" centered={false} />
          <Pin color="#E4572E" className="left-1/2 top-0" />
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-ink/70">
            Dean&apos;s lister
          </p>
          <ul className="mt-5 space-y-3">
            {education.deansList.map((d) => (
              <li key={d} className="flex items-center gap-3 text-sm">
                <Doodle kind="star" filled className="h-3.5 w-3.5 shrink-0 text-mustard" />
                <span className="font-medium text-ink/85">Dean&apos;s List — {d}</span>
              </li>
            ))}
          </ul>
          <div className="mt-7 border-t border-dashed border-ink/20 pt-5">
            <p className="font-bold">{education.degree}</p>
            <p className="mt-1 font-hand text-xl text-ink/70">
              {education.school} · {education.period}
            </p>
          </div>
          <Sticker color="#F5B841" textColor="#211D19" rotate={-4} className="absolute -top-4 -right-1 z-20">
            ★ 6× Dean&apos;s List
          </Sticker>
        </div>
      </Reveal>

      {/* currently strip — bottom margin keeps the next section's torn edge
          from covering the wrapped chips */}
      <Reveal delay={0.2} className="mb-10">
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <span className="-rotate-1 font-hand text-3xl text-ink/70">currently →</span>
          {profile.currently.map((c, i) => (
            <span
              key={c.label}
              className="inline-flex rotate-[var(--r)] items-baseline gap-2 border border-line bg-paper px-4 py-2 shadow-card-light"
              style={{ "--r": `${[-1.5, 1, -0.5][i % 3]}deg` } as React.CSSProperties}
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-coral-ink">
                {c.label}
              </span>
              <span className="text-sm font-bold">{c.value}</span>
            </span>
          ))}
        </div>
      </Reveal>
    </div>
  );
}
