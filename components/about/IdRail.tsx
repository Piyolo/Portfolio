"use client";

import { useState } from "react";
import { Github, Linkedin, Mail, Copy, Check } from "lucide-react";
import { profile } from "@/lib/data";
import IdCard from "./IdCard";

/**
 * The sticky left rail on page one: the ID badge, an availability pill,
 * two quick links, and a copy-to-clipboard email button.
 *
 * The badge itself is `IdCard`, added in a later pass — this component
 * owns the rail around it.
 */
export default function IdRail() {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can be denied; the email is still shown as text.
      setCopied(false);
    }
  }

  return (
    <div className="id-rail flex flex-col gap-4">
      {/* ID badge */}
      <IdCard />

      {/* availability */}
      <div className="flex w-full max-w-[340px] items-center gap-2 border border-line bg-chalk px-4 py-2.5 shadow-card-light">
        <span className="anim-pulse h-2 w-2 shrink-0 rounded-full bg-[#16A34A]" aria-hidden="true" />
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/75">
          Open to software engineering roles
        </span>
      </div>

      {/* quick links */}
      <div className="flex w-full max-w-[340px] items-center gap-2">
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn"
          className="flex h-10 w-10 items-center justify-center border border-line bg-chalk text-ink/70 shadow-card-light transition-all hover:-translate-y-0.5 hover:border-coral hover:text-coral"
        >
          <Linkedin size={15} aria-hidden="true" />
        </a>
        <a
          href={profile.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          className="flex h-10 w-10 items-center justify-center border border-line bg-chalk text-ink/70 shadow-card-light transition-all hover:-translate-y-0.5 hover:border-coral hover:text-coral"
        >
          <Github size={15} aria-hidden="true" />
        </a>
        <a
          href={`mailto:${profile.email}`}
          aria-label="Email"
          className="flex h-10 w-10 items-center justify-center border border-line bg-chalk text-ink/70 shadow-card-light transition-all hover:-translate-y-0.5 hover:border-coral hover:text-coral"
        >
          <Mail size={15} aria-hidden="true" />
        </a>
      </div>

      {/* copy email */}
      <button
        type="button"
        onClick={copyEmail}
        className="flex w-full max-w-[340px] items-center gap-2 border border-dashed border-ink/25 bg-paper px-3 py-2.5 text-left transition-colors hover:border-coral hover:bg-chalk"
      >
        <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-ink/70">
          {profile.email}
        </span>
        {copied ? (
          <Check size={13} className="shrink-0 text-teal" aria-hidden="true" />
        ) : (
          <Copy size={13} className="shrink-0 text-ink/40" aria-hidden="true" />
        )}
        <span className="sr-only">{copied ? "Copied" : "Copy email address"}</span>
      </button>
    </div>
  );
}
