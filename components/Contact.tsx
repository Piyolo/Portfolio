"use client";

import { useState } from "react";
import { profile } from "@/lib/data";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";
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
    <section id="contact" className="relative bg-ink/75 px-6 py-28 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow
            label="Contact"
            title="Let's build something worth shipping."
            mark="worth shipping."
          />
        </Reveal>

        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal delay={0.05} className="lg:col-span-5">
            <p className="leading-relaxed text-smoke">
              I&apos;m looking for software engineering roles — happy to talk
              about full-stack work, mobile development, or anything ML/CV
              related. Reach out directly or send a message.
            </p>
            <div className="mt-8 space-y-px border border-line bg-line">
              {channels.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  target={c.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="group flex items-center gap-4 bg-coal p-5 transition-colors hover:bg-[#181822]"
                >
                  <span className="border border-line p-2.5 text-gold transition-colors group-hover:border-gold/50">
                    <c.icon size={16} />
                  </span>
                  <span className="flex-1 text-sm text-paper/85 break-all">{c.label}</span>
                  <ArrowUpRight
                    size={15}
                    className="text-smoke opacity-0 transition-all group-hover:text-pink group-hover:opacity-100"
                  />
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="border border-line p-8 lg:p-10">
              {/* Honeypot */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute left-[-9999px] h-0 w-0 opacity-0"
              />
              <div className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-paper/50">
                      Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      required
                      className="w-full border border-line bg-transparent px-4 py-3.5 text-sm outline-none transition-colors focus:border-pink"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-paper/50">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      className="w-full border border-line bg-transparent px-4 py-3.5 text-sm outline-none transition-colors focus:border-pink"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="message" className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-paper/50">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    className="w-full resize-none border border-line bg-transparent px-4 py-3.5 text-sm outline-none transition-colors focus:border-pink"
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex items-center gap-2 rounded-full bg-pink px-8 py-4 text-sm font-bold uppercase tracking-wide text-chalk shadow-pink transition-all hover:-translate-y-0.5 hover:bg-pink-deep disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  Send message
                  <ArrowUpRight size={15} />
                </button>
                {status === "sent" && (
                  <p className="text-sm text-gold">✓ Message sent — I&apos;ll get back to you soon.</p>
                )}
                {status === "error" && (
                  <p className="text-sm text-pink">
                    ✗ Something went wrong — email me directly at {profile.email}.
                  </p>
                )}
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
