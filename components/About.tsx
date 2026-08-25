import Image from "next/image";
import { profile, education } from "@/lib/data";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";
import { MapPin, GraduationCap, Target, Mail } from "lucide-react";

const facts = [
  { icon: MapPin, label: "location", value: profile.location },
  { icon: GraduationCap, label: "education", value: `${education.degree} — ${education.honor}` },
  { icon: Target, label: "focus", value: "Mobile · ML/CV · Full-Stack" },
  { icon: Mail, label: "contact", value: profile.email },
];

export default function About() {
  return (
    <section id="about" className="relative mx-auto max-w-7xl px-6 py-28 lg:px-12">
      <Reveal>
        <Eyebrow
          label="About"
          title="Building things people"
          accent="actually rely on."
        />
      </Reveal>

      <div className="grid items-start gap-10 md:grid-cols-5">
        <div className="md:col-span-3 space-y-6">
          <Reveal delay={0.05}>
            <p className="text-lg leading-relaxed text-ink/90">{profile.summary}</p>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="leading-relaxed text-muted">
              My work sits at the intersection of hardware, on-device machine
              learning, and practical software — an object detection app for
              visually impaired users, a soil monitor for farmers, a procurement
              system for a government office. I care about tools that hold up
              outside a demo: offline-first, fast on weak hardware, and usable
              by people who didn&apos;t ask to think about the tech underneath.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label} className="glass glass-hover rounded-2xl p-5">
                  <dt className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-cyan mb-2">
                    <f.icon size={13} /> {f.label}
                  </dt>
                  <dd className="text-sm leading-snug text-ink/90 break-words">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <Reveal delay={0.15} parallax={40} className="md:col-span-2">
          <div className="group relative mx-auto max-w-xs md:max-w-none">
            <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-cyan/30 via-violet/20 to-pink/30 opacity-60 blur-2xl animate-pulseGlow" />
            <div className="relative overflow-hidden rounded-[1.75rem] glass p-2">
              <Image
                src={profile.photo}
                alt={profile.name}
                width={480}
                height={480}
                sizes="(max-width: 768px) 320px, 480px"
                className="w-full rounded-[1.4rem] object-cover aspect-square transition-transform duration-700 group-hover:scale-[1.03]"
                priority
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
