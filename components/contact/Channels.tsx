"use client";

import { useState } from "react";
import { contactChannels } from "@/lib/data";
import { Check, Copy, Mail, Phone, Linkedin, Github, ArrowUpRight } from "lucide-react";
import Reveal from "../Reveal";
import Eyebrow from "../Eyebrow";
import { Tape } from "../collage/CollageKit";

const ICONS = {
  mail: Mail,
  phone: Phone,
  linkedin: Linkedin,
  github: Github,
} as const;

const TILTS = [-0.8, 0.7, -0.6, 0.9];
const TAPES = ["#0E7C7B", "#C22460", "#F5B841", "#4D7CFE"];

function ChannelCard({
  channel,
  index,
}: {
  channel: (typeof contactChannels)[number];
  index: number;
}) {
  const [copied, setCopied] = useState(false);
  const Icon = ICONS[channel.icon as keyof typeof ICONS] ?? Mail;
  const external = channel.href.startsWith("http");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(channel.label);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be denied — the address is still selectable text.
    }
  };

  return (
    <article
      className="group relative flex rotate-[var(--r)] flex-col border border-line bg-paper p-5 pt-7 shadow-card-light transition-all duration-300 hover:-translate-y-1 hover:rotate-0 hover:shadow-card"
      style={{ "--r": `${TILTS[index % TILTS.length]}deg` } as React.CSSProperties}
    >
      <Tape
        color={TAPES[index % TAPES.length]}
        pattern={index % 2 ? "dots" : "stripes"}
        rotate={-4}
        className="-top-3 left-8"
        centered={false}
      />

      <span className="flex h-11 w-11 items-center justify-center border-2 border-ink/15 bg-chalk text-coral transition-colors group-hover:border-coral">
        <Icon size={17} aria-hidden="true" />
      </span>

      <h3 className="mt-4 break-all font-display text-base leading-snug text-ink">
        {channel.label}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/65">{channel.purpose}</p>

      <div className="mt-5 flex items-center gap-2">
        <a
          href={channel.href}
          target={external ? "_blank" : undefined}
          rel={external ? "noreferrer" : undefined}
          className="inline-flex flex-1 items-center justify-center gap-1.5 border-2 border-ink bg-chalk px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-ink transition-colors hover:bg-ink hover:text-chalk"
        >
          {external ? "open" : channel.icon === "phone" ? "call" : "write"}
          <ArrowUpRight size={12} aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${channel.label}`}
          className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center border-2 border-dashed border-ink/30 bg-chalk text-ink/60 transition-colors hover:border-coral hover:text-coral"
        >
          {copied ? <Check size={14} className="text-teal" aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
        </button>
      </div>
      <p aria-live="polite" className="mt-2 h-4 font-mono text-[9px] uppercase tracking-[0.2em] text-teal">
        {copied ? "copied to clipboard" : ""}
      </p>
    </article>
  );
}

export default function Channels() {
  return (
    <section id="channels" className="relative bg-paper/90 px-6 py-28 lg:px-10">
      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow label="Channels" title="Four ways to reach me." mark="reach me." accent="#C22460" />
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {contactChannels.map((c, i) => (
            <Reveal key={c.label} delay={0.04 + i * 0.05}>
              <ChannelCard channel={c} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
