"use client";

import { useState } from "react";
import { profile } from "@/lib/data";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";
import { Doodle, Tape, Pin, TornEdge } from "./collage/CollageKit";
import { Github, Linkedin, Mail, Phone, ArrowUpRight } from "lucide-react";

type Status = "idle" | "sending" | "sent" | "error";

export default function Contact() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
      company: (form.elements.namedItem("company") as HTMLInputElement).value,
    };

    // Honeypot: bots that auto-fill every field get a fake success.
    if (data.company) {
      setStatus("sent");
      form.reset();
      return;
    }

    if (!data.name || !data.email || !data.message || !/^\S+@\S+\.\S+$/.test(data.email)) {
      setStatus("error");
      return;
    }

    setStatus("sending");
    try {
      const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
      if (key) {
        // Static-friendly delivery via Web3Forms (no server required).
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: key,
            name: data.name,
            email: data.email,
            message: data.message,
            subject: `New portfolio message from ${data.name}`,
            from_name: "Portfolio contact form",
          }),
        });
        const json = await res.json();
        if (!json.success) throw new Error("Delivery failed");
      } else {
        // No key configured — open the visitor's email client prefilled.
        const subject = encodeURIComponent(`New portfolio message from ${data.name}`);
        const body = encodeURIComponent(`${data.message}\n\n— ${data.name} <${data.email}>`);
        window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      }
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  const channels = [
    { icon: Mail, label: profile.email, href: `mailto:${profile.email}` },
    { icon: Phone, label: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    { icon: Linkedin, label: "linkedin.com/in/piolo-mangilog", href: profile.linkedin },
    { icon: Github, label: "github.com/Piyolo", href: profile.github },
  ];

  return (
    <section id="contact" className="relative bg-kraft/90 px-6 py-28 lg:px-10">
      <TornEdge fill="rgb(var(--c-kraft))" className="-top-6 h-6 w-full" />
      <div className="dot-grid-faint pointer-events-none absolute inset-0" />
      <Doodle kind="squiggle" strokeWidth={2} className="pointer-events-none absolute left-10 top-32 hidden h-14 w-44 text-ink/10 lg:block" />
      <Doodle kind="star" filled className="pointer-events-none absolute bottom-24 right-12 hidden h-8 w-8 text-ink/10 lg:block" />

      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow
            label="Contact"
            title="Let's build something worth shipping."
            mark="worth shipping."
            accent="#0E7C7B"
          />
        </Reveal>

        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal delay={0.05} className="lg:col-span-5">
            <p className="leading-relaxed text-ink/75">
              I&apos;m looking for AI automation, agentic engineering, or
              full-stack roles — happy to talk about multi-agent workflows,
              automation, or full-stack systems. Reach out directly or send a
              message.
            </p>
            <div className="mt-9 space-y-4">
              {channels.map((c, i) => (
                <Reveal key={c.label} delay={i * 0.05}>
                  <a
                    href={c.href}
                    target={c.href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                    className="group relative rotate-[var(--r)] flex items-center gap-4 bg-chalk p-4 shadow-card-light transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
                    style={{ "--r": `${(i % 2 === 0 ? -1 : 1) * 0.7}deg` } as React.CSSProperties}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink/10 text-coral transition-colors group-hover:border-coral group-hover:text-coral">
                      <c.icon size={16} />
                    </span>
                    <span className="flex-1 break-all text-sm font-medium text-ink/85">{c.label}</span>
                    <ArrowUpRight
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-ink/30 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral"
                    />
                  </a>
                </Reveal>
              ))}
            </div>
            <p className="mt-8 -rotate-1 font-hand text-2xl text-ink/60">
              or just say hi — I answer fast ↓
            </p>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="relative border-2 border-ink/15 bg-chalk p-7 pt-11 shadow-card sm:p-9"
            >
              <Tape color="#0E7C7B" pattern="grid" rotate={-2} className="-top-4 left-10" centered={false} />
              <Pin color="#E4572E" className="right-10 top-0" />
              <Doodle kind="heart" filled className="absolute bottom-4 right-5 h-5 w-5 text-berry/50" />

              <div className="lined-paper">
                {/* Honeypot */}
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute left-[-9999px] h-0 w-0 opacity-0"
                />
                <div className="space-y-7">
                  <div className="grid gap-7 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className="mb-1 block font-mono text-[10px] uppercase tracking-[0.25em] text-ink/60">
                        Name
                      </label>
                      <input
                        id="name"
                        name="name"
                        required
                        placeholder="your name"
                        className="w-full border-b-2 border-dashed border-ink/25 bg-transparent px-1 py-2 font-hand text-2xl text-ink outline-none transition-colors placeholder:text-ink/25 focus:border-coral"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="mb-1 block font-mono text-[10px] uppercase tracking-[0.25em] text-ink/60">
                        Email
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        className="w-full border-b-2 border-dashed border-ink/25 bg-transparent px-1 py-2 font-hand text-2xl text-ink outline-none transition-colors placeholder:text-ink/25 focus:border-coral"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="message" className="mb-1 block font-mono text-[10px] uppercase tracking-[0.25em] text-ink/60">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={4}
                      placeholder="tell me about your project…"
                      className="w-full resize-none border-b-2 border-dashed border-ink/25 bg-transparent px-1 py-2 font-hand text-2xl leading-snug text-ink outline-none transition-colors placeholder:text-ink/25 focus:border-coral"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="inline-flex items-center gap-2 bg-coral-deep px-8 py-4 font-mono text-sm font-bold uppercase tracking-widest text-[#FFFDF7] shadow-sticker transition-all hover:-translate-y-1 hover:bg-[#A9371A] hover:shadow-[0_5px_0_rgba(33,29,25,0.85)] disabled:translate-y-0 disabled:opacity-60"
                    >
                      Send message
                      <ArrowUpRight size={15} />
                    </button>
                    {status === "sent" && (
                      <p role="status" aria-live="polite" className="font-hand text-2xl text-teal">✓ sent — I&apos;ll get back to you soon!</p>
                    )}
                    {status === "error" && (
                      <p role="status" aria-live="polite" className="font-hand text-2xl text-coral">✗ hmm, something went wrong — email me at {profile.email}</p>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
