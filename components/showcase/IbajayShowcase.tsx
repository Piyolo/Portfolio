"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { Github, Globe, Smartphone, Store, MapPinned, LayoutDashboard } from "lucide-react";
import Eyebrow from "../Eyebrow";
import Reveal from "../Reveal";
import { PhoneFrame, BrowserFrame, CustomerHomeMock, VendorInboxMock, TrackingMapMock, AdminConsoleMock } from "./mocks";
import { Tape, Doodle, Sticker } from "../collage/CollageKit";

const TABS = [
  {
    id: "website",
    label: "Website",
    icon: Globe,
    caption: "The marketing site — “Built for Ibajay”, a living map of the town's food scene.",
    kind: "wide" as const,
  },
  {
    id: "customer",
    label: "Customer app",
    icon: Smartphone,
    caption: "Browse carinderias nearby, order in a few taps, track it live.",
    kind: "phone" as const,
  },
  {
    id: "vendor",
    label: "Vendor app",
    icon: Store,
    caption: "Vendors run their store from their pocket — accept orders, prep, hand off.",
    kind: "phone" as const,
  },
  {
    id: "tracking",
    label: "Live tracking",
    icon: MapPinned,
    caption: "GPS pings stream over WebSockets — customers watch the scooter move in real time.",
    kind: "phone" as const,
  },
  {
    id: "admin",
    label: "Admin console",
    icon: LayoutDashboard,
    caption: "The platform control room — orders, vendors, reviews, and promos at a glance.",
    kind: "wide" as const,
  },
];

/**
 * The interactive product theater — manually switch views via tabs, or click
 * the preview to open the real thing. Used standalone and in the pinned strip.
 */
export function IbajayTheater({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rX = useSpring(useTransform(my, [-0.5, 0.5], [5, -5]), { stiffness: 120, damping: 18 });
  const rY = useSpring(useTransform(mx, [-0.5, 0.5], [-6, 6]), { stiffness: 120, damping: 18 });

  function onMove(e: React.MouseEvent) {
    const r = frameRef.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onLeave() {
    mx.set(0);
    my.set(0);
  }

  const tab = TABS[active];
  const stageHref =
    tab.id === "website"
      ? "https://www.ibajayeats.linkpc.net/"
      : "https://github.com/Piyolo/ibajay-delivery";

  return (
    <div style={{ perspective: 1200 }} className="w-full">
      <motion.div
        ref={frameRef}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ rotateX: rX, rotateY: rY, transformStyle: "preserve-3d" }}
        className="relative rounded-3xl border border-ink/10 bg-chalk p-4 shadow-card sm:p-6"
      >
        <Tape color="#F97316" pattern="stripes" rotate={-2} className="-top-4 left-1/2" />

        {/* tabs */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {TABS.map((t, i) => {
            const Icon = t.icon;
            const isActive = i === active;
            return (
              <button
                key={t.id}
                onClick={() => setActive(i)}
                className={`relative flex items-center gap-1.5 border px-3 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest transition-all ${
                  isActive
                    ? "-translate-y-0.5 border-ink bg-[#F97316] text-ink shadow-sticker"
                    : "border-ink/15 bg-paper text-ink/70 hover:-translate-y-0.5 hover:border-[#F97316]/60 hover:text-ink"
                }`}
              >
                <Icon size={12} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* device stage — click to open the real thing */}
        <a
          href={stageHref}
          target="_blank"
          rel="noreferrer"
          className={`group relative flex ${compact ? "h-[26vh] sm:h-[32vh]" : "h-[560px]"} cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-ink/10 bg-paper dot-grid-faint`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(249,115,22,0.08),transparent_60%)]" />
          <AnimatePresence mode="wait">
            <motion.div
              key={tab.id}
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.98 }}
              transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
              className="h-full w-full"
            >
              {tab.kind === "phone" ? (
                <PhoneFrame fill={compact}>
                  {tab.id === "customer" && <CustomerHomeMock />}
                  {tab.id === "vendor" && <VendorInboxMock />}
                  {tab.id === "tracking" && <TrackingMapMock />}
                </PhoneFrame>
              ) : tab.id === "website" ? (
                <div className={`mx-auto flex h-full ${compact ? "max-w-lg" : "max-w-xl"} px-2`}>
                  <BrowserFrame url="ibajayeats.linkpc.net" tall={!compact} fill={compact}>
                    <div className="relative h-full">
                      <Image
                        src="/showcase/ibajay-web.jpg"
                        alt="IbajayEats marketing website"
                        fill
                        sizes="(max-width: 768px) 100vw, 580px"
                        className="object-cover object-top"
                        priority
                      />
                    </div>
                  </BrowserFrame>
                </div>
              ) : (
                <div className={`mx-auto flex h-full ${compact ? "max-w-lg" : "max-w-xl"} px-2`}>
                  <BrowserFrame url="admin.ibajayeats — internal console" fill={compact}>
                    <AdminConsoleMock />
                  </BrowserFrame>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          {/* open hint */}
          <span className="pointer-events-none absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-chalk/90 px-3 py-1.5 font-mono text-[9px] uppercase tracking-widest text-ink/80 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
            Open {tab.id === "website" ? "live site" : "source"} ↗
          </span>
        </a>

        {/* caption */}
        <div className={`min-h-[24px] items-center justify-center ${compact ? "mt-3 hidden sm:flex" : "mt-4 flex"}`}>
          <AnimatePresence mode="wait">
            <motion.p
              key={`cap-${tab.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="text-center font-mono text-[11px] text-ink/60"
            >
              {tab.caption} — click the preview to open it.
            </motion.p>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

/** Full standalone section (story + theater). The pinned sequence uses the theater directly. */
export default function IbajayShowcase() {
  const secRef = useRef<HTMLElement>(null);
  const { scrollYProgress: enterP } = useScroll({ target: secRef, offset: ["start end", "center center"] });
  const { scrollYProgress: driftP } = useScroll({ target: secRef, offset: ["start end", "end start"] });
  const enterRX = useTransform(enterP, [0, 1], [14, 0]);
  const enterScale = useTransform(enterP, [0, 1], [0.96, 1]);
  const glow1Y = useTransform(driftP, [0, 1], [-70, 90]);
  const glow2Y = useTransform(driftP, [0, 1], [90, -70]);
  const headingY = useTransform(driftP, [0, 1], [40, -40]);

  return (
    <section ref={secRef} id="ibajayeats" className="relative overflow-hidden bg-paper/90 px-6 py-28 lg:px-10">
      <motion.div aria-hidden style={{ y: glow1Y }} className="pointer-events-none absolute -left-40 top-24 h-[480px] w-[480px] rounded-full bg-[#F97316]/10 blur-3xl" />
      <motion.div aria-hidden style={{ y: glow2Y }} className="pointer-events-none absolute -right-40 bottom-24 h-[420px] w-[420px] rounded-full bg-coral/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <motion.div style={{ y: headingY }}>
            <Eyebrow
              label="Featured build"
              title="One month. One hometown. One full platform."
              mark="One full platform."
              accent="#F97316"
            />
          </motion.div>
        </Reveal>

        <div className="grid items-center gap-14 lg:grid-cols-12">
          <Reveal flip className="lg:col-span-5">
            <p className="mb-4 inline-block">
              <Sticker color="#F97316" rotate={-1.5}>
                <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-chalk anim-pulse" />
                IbajayEats · Live beta
              </Sticker>
            </p>
            <h3 className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              A food delivery platform for the town I grew up in.
            </h3>
            <p className="mt-5 leading-relaxed text-ink/75">
              Carinderias and burger stands in Ibajay, Aklan had no way to take orders
              online — so I built the whole thing myself in one month: the website, two
              Flutter mobile apps, an admin console, and a real-time FastAPI + PostgreSQL
              backend with live GPS tracking and chat.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { v: "1", l: "month build" },
                { v: "4", l: "clients" },
                { v: "2", l: "mobile apps" },
                { v: "100%", l: "open source" },
              ].map((m) => (
                <div key={m.l} className="border border-line bg-chalk px-3 py-3.5 text-center shadow-card-light">
                  <p className="font-display text-2xl text-[#F97316]">{m.v}</p>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-widest text-ink/50">{m.l}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {["Flutter", "FastAPI", "PostgreSQL", "React", "TypeScript", "WebSockets", "Docker"].map((s) => (
                <span key={s} className="border border-dashed border-ink/30 bg-chalk px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ink/65">
                  {s}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="https://github.com/Piyolo/ibajay-delivery"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#F97316] px-7 py-3.5 font-mono text-sm font-bold uppercase tracking-wide text-[#FFFDF7] shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-[#ea580c]"
              >
                <Github size={16} /> Explore the code
              </a>
              <a
                href="https://www.ibajayeats.linkpc.net/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border-2 border-[#F97316]/60 bg-chalk px-7 py-3.5 font-mono text-sm font-bold uppercase tracking-wide text-[#F97316] transition-all hover:-translate-y-0.5 hover:bg-[#F97316]/10"
              >
                <Globe size={16} /> Visit live site
              </a>
            </div>
            <p className="mt-3 font-mono text-[11px] text-ink/45">github.com/Piyolo/ibajay-delivery · ibajayeats.linkpc.net</p>
            <Doodle kind="arrow" strokeWidth={2} className="mt-6 h-10 w-9 rotate-[130deg] text-[#F97316]" />
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7">
            <motion.div style={{ rotateX: enterRX, scale: enterScale, transformStyle: "preserve-3d" }}>
              <IbajayTheater />
            </motion.div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
