"use client";

import { useState } from "react";
import { profile } from "@/lib/data";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";
import { Github, Linkedin, Mail, Phone, Send } from "lucide-react";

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
    <section id="contact" className="relative mx-auto max-w-7xl px-6 py-28 lg:px-12">
      <Reveal>
        <Eyebrow label="Contact" title="Let's build" accent="something." />
      </Reveal>

      <div className="grid gap-10 md:grid-cols-5">
        <Reveal delay={0.05} className="md:col-span-2">
          <p className="leading-relaxed text-muted mb-8">
            I&apos;m looking for software engineering roles — happy to talk
            about full-stack work, mobile development, or anything ML/CV
            related. Reach out directly or send a message.
          </p>
          <div className="space-y-4">
            <a
              href={`mailto:${profile.email}`}
              className="glass glass-hover flex items-center gap-4 rounded-2xl p-4 group"
            >
              <span className="glass rounded-xl p-3 text-cyan"><Mail size={17} /></span>
              <span className="text-sm break-all">{profile.email}</span>
            </a>
            <a
              href={`tel:${profile.phone.replace(/\s/g, "")}`}
              className="glass glass-hover flex items-center gap-4 rounded-2xl p-4"
            >
              <span className="glass rounded-xl p-3 text-violet"><Phone size={17} /></span>
              <span className="text-sm">{profile.phone}</span>
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="glass glass-hover flex items-center gap-4 rounded-2xl p-4"
            >
              <span className="glass rounded-xl p-3 text-cyan"><Linkedin size={17} /></span>
              <span className="text-sm">linkedin.com/in/piolo-mangilog</span>
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="glass glass-hover flex items-center gap-4 rounded-2xl p-4"
            >
              <span className="glass rounded-xl p-3 text-violet"><Github size={17} /></span>
              <span className="text-sm">github.com/Piyolo</span>
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.12} className="md:col-span-3">
          <form onSubmit={handleSubmit} className="glass rounded-[1.75rem] p-8">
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
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-2 block font-mono text-[11px] uppercase tracking-widest text-muted">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    required
                    className="w-full rounded-xl border border-line bg-white/[0.02] px-4 py-3 text-sm outline-none focus:border-cyan/60 transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="mb-2 block font-mono text-[11px] uppercase tracking-widest text-muted">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="w-full rounded-xl border border-line bg-white/[0.02] px-4 py-3 text-sm outline-none focus:border-cyan/60 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="message" className="mb-2 block font-mono text-[11px] uppercase tracking-widest text-muted">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  className="w-full resize-none rounded-xl border border-line bg-white/[0.02] px-4 py-3 text-sm outline-none focus:border-cyan/60 transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-7 py-3.5 text-sm font-medium text-bg shadow-glow hover:-translate-y-0.5 transition-transform disabled:opacity-60 disabled:hover:translate-y-0"
              >
                <Send size={14} />
                {status === "sending" ? "Sending…" : "Send message"}
              </button>
              {status === "sent" && (
                <p className="text-sm text-cyan">✓ Message sent — I&apos;ll get back to you soon.</p>
              )}
              {status === "error" && (
                <p className="text-sm text-amber-300">
                  ✗ Something went wrong — email me directly at {profile.email}.
                </p>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
