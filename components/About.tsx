import Image from "next/image";
import { profile, education } from "@/lib/data";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";

export default function About() {
  return (
    <section id="about" className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
      <Reveal>
        <Eyebrow label="About" title="Building things people actually rely on." />
      </Reveal>

      <div className="grid gap-8 md:grid-cols-5">
        <Reveal delay={0.1} className="md:col-span-3 space-y-4">
          <p className="text-base leading-relaxed text-ink/90">{profile.summary}</p>
          <p className="text-sm leading-relaxed text-muted">
            My work sits at the intersection of hardware, on-device machine learning, and
            practical software — an object detection app for visually impaired users, a
            soil monitor for farmers, a procurement system for a government office. I care
            about tools that hold up outside a demo: offline-first, fast on weak hardware,
            and usable by people who didn&apos;t ask to think about the tech underneath it.
          </p>
        </Reveal>

        <Reveal delay={0.2} className="md:col-span-2">
          <div className="term-window">
            <div className="term-titlebar">
              <span className="term-dot bg-[#FF5F56]" />
              <span className="term-dot bg-[#FFBD2E]" />
              <span className="term-dot bg-[#27C93F]" />
              <span className="ml-2 font-mono text-[11px] text-muted">profile.jpg</span>
            </div>
            <div className="p-4">
              <div className="group relative aspect-square w-full overflow-hidden border border-line">
                <Image
                  src={profile.photo}
                  alt={profile.name}
                  fill
                  sizes="320px"
                  className="object-cover grayscale contrast-125"
                  style={{ mixBlendMode: "luminosity" }}
                />
                <Image
                  src="/profile-masked.jpg"
                  alt={`${profile.name}, masked`}
                  fill
                  sizes="320px"
                  className="object-cover grayscale contrast-125 opacity-0 transition-opacity duration-[2500ms] ease-in-out group-hover:opacity-100"
                  style={{ mixBlendMode: "luminosity" }}
                />
                <div className="absolute inset-0 bg-mint/10 pointer-events-none" />
              </div>
              <dl className="mt-4 space-y-3 font-mono text-xs">
                <div>
                  <dt className="text-muted">location:</dt>
                  <dd className="text-ink">{profile.location}</dd>
                </div>
                <div>
                  <dt className="text-muted">education:</dt>
                  <dd className="text-ink">{education.degree}</dd>
                  <dd className="text-mint">{education.honor} · {education.school}</dd>
                </div>
                <div>
                  <dt className="text-muted">focus:</dt>
                  <dd className="text-ink">Mobile · ML · Full-Stack</dd>
                </div>
                <div>
                  <dt className="text-muted">contact:</dt>
                  <dd className="text-ink break-all">{profile.email}</dd>
                  <dd className="text-ink">{profile.phone}</dd>
                </div>
              </dl>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
