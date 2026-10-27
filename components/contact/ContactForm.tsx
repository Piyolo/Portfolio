"use client";

import { useState } from "react";
import { profile } from "@/lib/data";
import { Send, Check, AlertCircle } from "lucide-react";
import Reveal from "../Reveal";
import Eyebrow from "../Eyebrow";
import { Pin, Tape, Doodle } from "../collage/CollageKit";

type Status = "idle" | "sending" | "sent" | "draft" | "error";

const FIELD =
  "w-full border-b-2 border-dashed border-ink/25 bg-transparent px-1 py-2 font-hand text-2xl text-ink outline-none transition-colors placeholder:text-ink/25 focus:border-coral";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value.trim();
    const email = (form.elements.namedItem("email") as HTMLInputElement).value.trim();
    const subject = (form.elements.namedItem("subject") as HTMLInputElement).value.trim();
    const message = (form.elements.namedItem("message") as HTMLTextAreaElement).value.trim();
    const honey = (form.elements.namedItem("company") as HTMLInputElement).value;

    // Bots that fill every field get a fake success and nothing is sent.
    if (honey) {
      setStatus("sent");
      form.reset();
      return;
    }
    if (!name || !message || !/^\S+@\S+\.\S+$/.test(email)) {
      setStatus("error");
      return;
    }

    setStatus("sending");
    const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
    if (!key) {
      // Static hosting with no form key: hand the draft to the visitor's own
      // email client. Nothing is pretended to be delivered.
      const body = encodeURIComponent(`${message}\n\n— ${name} <${email}>`);
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(
        subject || `Portfolio message from ${name}`,
      )}&body=${body}`;
      setStatus("draft");
      return;
    }

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key,
          name,
          email,
          message,
          subject: subject || `New portfolio message from ${name}`,
          from_name: "Portfolio contact form",
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error("Delivery failed");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact-form" className="relative bg-kraft/90 px-6 py-28 lg:px-10">
      <div className="dot-grid-faint pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow label="Contact form" title="Drop me a line." mark="line." accent="#E4572E" />
        </Reveal>

        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal delay={0.04} className="lg:col-span-4">
            <p className="text-lg leading-relaxed text-ink/75">
              A role, a project, a question about how something here was built —
              all welcome. Two or three sentences is plenty to start.
            </p>
            <div className="mt-8 -rotate-1 border border-dashed border-ink/25 bg-chalk p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/55">
                what happens next
              </p>
              <ol className="mt-4 space-y-3 text-sm text-ink/80">
                <li className="flex gap-3">
                  <span className="font-display text-coral">01</span> Your note lands in my inbox.
                </li>
                <li className="flex gap-3">
                  <span className="font-display text-coral">02</span> I reply within a day, usually sooner.
                </li>
                <li className="flex gap-3">
                  <span className="font-display text-coral">03</span> We talk scope, timing, and whether I fit.
                </li>
              </ol>
            </div>
            <Doodle kind="squiggle" className="mt-8 h-10 w-40 -rotate-3 text-coral/40" strokeWidth={2.2} />
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-8">
            <form
              onSubmit={handleSubmit}
              className="relative -rotate-[0.4deg] border-2 border-ink/15 bg-chalk p-7 pt-11 shadow-card sm:p-9 sm:pt-12"
            >
              <Tape color="#0E7C7B" pattern="grid" rotate={-2} className="-top-4 left-10" centered={false} />
              <Pin color="#E4572E" className="right-10 top-0" />
              <Doodle kind="heart" filled className="absolute bottom-4 right-5 h-5 w-5 text-berry/40" />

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
                    <label htmlFor="cf-name" className="mb-1 block font-mono text-[10px] uppercase tracking-[0.25em] text-ink/60">
                      Your name
                    </label>
                    <input id="cf-name" name="name" required placeholder="your name" className={FIELD} />
                  </div>
                  <div>
                    <label htmlFor="cf-email" className="mb-1 block font-mono text-[10px] uppercase tracking-[0.25em] text-ink/60">
                      Your email
                    </label>
                    <input
                      id="cf-email"
                      name="email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      className={FIELD}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="cf-subject" className="mb-1 block font-mono text-[10px] uppercase tracking-[0.25em] text-ink/60">
                    Subject <span className="text-ink/35">(optional)</span>
                  </label>
                  <input
                    id="cf-subject"
                    name="subject"
                    placeholder="a role, a build, a question…"
                    className={FIELD}
                  />
                </div>
                <div>
                  <label htmlFor="cf-message" className="mb-1 block font-mono text-[10px] uppercase tracking-[0.25em] text-ink/60">
                    Message
                  </label>
                  <textarea
                    id="cf-message"
                    name="message"
                    required
                    rows={4}
                    placeholder="tell me what you're making…"
                    className={`${FIELD} resize-none leading-snug`}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex items-center gap-2 bg-coral-deep px-8 py-4 font-mono text-sm font-bold uppercase tracking-widest text-[#FFFDF7] shadow-sticker transition-all hover:-translate-y-1 hover:bg-[#A9371A] disabled:translate-y-0 disabled:opacity-60"
                  >
                    {status === "sending" ? "Sending…" : "Send message"}
                    <Send size={15} aria-hidden="true" />
                  </button>

                  <p role="status" aria-live="polite" className="max-w-md font-hand text-2xl leading-tight">
                    {status === "sent" && (
                      <span className="flex items-center gap-2 text-teal">
                        <Check size={18} aria-hidden="true" /> sent — talk soon!
                      </span>
                    )}
                    {status === "draft" && (
                      <span className="text-teal">your email app has the draft — hit send there</span>
                    )}
                    {status === "error" && (
                      <span className="flex items-center gap-2 text-coral-ink">
                        <AlertCircle size={18} aria-hidden="true" />
                        didn&apos;t go through — email {profile.email}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
