"use client";

import { useState } from "react";
import { profile } from "@/lib/data";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";
import { Github, Linkedin, Mail, Phone } from "lucide-react";

type Status = "idle" | "sending" | "sent" | "error";

export default function Contact() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
      company: (form.elements.namedItem("company") as HTMLInputElement).value,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
      <Reveal>
        <Eyebrow label="Contact" title="Let's build something." />
      </Reveal>

      <div className="grid gap-8 md:grid-cols-5">
        <Reveal delay={0.1} className="md:col-span-2">
          <p className="text-sm leading-relaxed text-muted mb-8">
            I&apos;m looking for software engineering roles — happy to talk about
            full-stack work, mobile development, or anything ML/CV related. Reach out
            directly or send a message.
          </p>
          <div className="space-y-4 font-mono text-sm">
            <a href={`mailto:${profile.email}`} className="flex items-center gap-3 text-ink hover:text-mint transition-colors">
              <Mail size={16} className="text-mint" /> {profile.email}
            </a>
            <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 text-ink hover:text-mint transition-colors">
              <Phone size={16} className="text-mint" /> {profile.phone}
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-ink hover:text-mint transition-colors">
              <Linkedin size={16} className="text-mint" /> linkedin.com/in/piolo-mangilog
            </a>
            <a href={profile.github} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-ink hover:text-mint transition-colors">
              <Github size={16} className="text-mint" /> github.com/Piyolo
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.2} className="md:col-span-3">
          <form onSubmit={handleSubmit} className="term-window">
            <div className="term-titlebar">
              <span className="term-dot bg-[#FF5F56]" />
              <span className="term-dot bg-[#FFBD2E]" />
              <span className="term-dot bg-[#27C93F]" />
              <span className="ml-2 font-mono text-[11px] text-muted">new-message.sh</span>
            </div>
            <div className="p-6 space-y-5">
              {/* Honeypot — hidden from real visitors via CSS, bots that
                  auto-fill every field trip this and get silently ignored. */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute left-[-9999px] h-0 w-0 opacity-0"
              />
              <div>
                <label htmlFor="name" className="block font-mono text-[11px] text-muted mb-2">
                  --name
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  className="w-full border border-line bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-mint transition-colors font-mono"
                />
              </div>
              <div>
                <label htmlFor="email" className="block font-mono text-[11px] text-muted mb-2">
                  --email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full border border-line bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-mint transition-colors font-mono"
                />
              </div>
              <div>
                <label htmlFor="message" className="block font-mono text-[11px] text-muted mb-2">
                  --message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={4}
                  className="w-full border border-line bg-bg px-4 py-3 text-sm text-ink outline-none focus:border-mint transition-colors resize-none font-mono"
                />
              </div>
              <button
                type="submit"
                disabled={status === "sending"}
                className="bg-mint px-6 py-3 font-mono text-xs text-bg transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {status === "sending" ? "sending…" : "./send"}
              </button>
              {status === "sent" && (
                <p className="font-mono text-xs text-mint">✓ message sent — I&apos;ll get back to you soon.</p>
              )}
              {status === "error" && (
                <p className="font-mono text-xs text-amber">
                  ✗ something went wrong. email me directly at {profile.email}.
                </p>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
