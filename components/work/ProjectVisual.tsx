"use client";

import Image from "next/image";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { BrowserFrame, PhoneFrame, CustomerHomeMock, ScholarMock, BlindspotCameraMock, BlindspotSplashMock } from "../showcase/mocks";
import { DtrAppMock, McSupervisorMock } from "./arts";
import { Tape } from "../collage/CollageKit";
import type { WorkSlug } from "@/lib/work";

// tiny helper so depth hooks stay readable below
function useTransformSafe(v: MotionValue<number>, fn: (v: number) => number) {
  return useTransform(v, fn);
}

/**
 * Per-project visual composition, sized to sit inside a polaroid print.
 * `p` is the segment-local scroll progress (0..1) — visuals drift apart
 * as the scene enters and exits.
 */
export default function ProjectVisual({
  slug,
  p,
  center,
  mobile,
}: {
  slug: WorkSlug;
  p: MotionValue<number>;
  center: number;
  mobile: boolean;
}) {
  // depth drift — layers separate as the scene plays
  const backY = useTransformSafe(p, (v) => (center - v) * (mobile ? 8 : 20));
  const frontY = useTransformSafe(p, (v) => (center - v) * (mobile ? -6 : -14));
  const frontX = useTransformSafe(p, (v) => (center - v) * (mobile ? 3 : 10));
  const frontRot = useTransformSafe(p, (v) => (center - v) * (mobile ? -1 : -2.5));

  if (slug === "mc-supervisor") {
    return (
      <div className="relative flex h-full w-full items-center justify-center p-2">
        <motion.div style={{ y: backY }} className="h-full w-[96%] max-w-3xl scale-[0.9] overflow-hidden border border-ink/15 shadow-[0_24px_60px_rgba(33,29,25,0.35)]">
          <div className="flex h-full flex-col">
            <div className="flex shrink-0 items-center gap-2 border-b border-[#2e3326] bg-[#0c0e09] px-3 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-2 font-mono text-[9px] text-[#939c8f]">MC - Supervisor — Rust server control center</span>
            </div>
            <div className="min-h-0 flex-1">
              <McSupervisorMock />
            </div>
          </div>
        </motion.div>
        <motion.div style={{ y: frontY, x: frontX, rotate: frontRot }} className="absolute bottom-2 right-1 w-36 sm:right-3 sm:w-44">
          <div className="relative rotate-[-2deg] border border-ink/10 bg-chalk px-3 pb-3 pt-6 shadow-card">
            <Tape color="#7C3AED" pattern="dots" rotate={7} className="-top-4 left-5" centered={false} />
            <p className="font-mono text-[8px] uppercase tracking-widest text-ink/70">Inno Setup · Windows</p>
            <p className="mt-0.5 text-sm font-extrabold text-[#6D28D9]">~9 MB installer</p>
            <p className="font-mono text-[8px] text-ink/65">java runtime auto-validated</p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (slug === "ibajay-delivery") {
    return (
      <div className="relative flex h-full w-full items-center justify-center p-2">
        <motion.div style={{ y: backY }} className="h-full w-[88%] max-w-xl">
          <BrowserFrame url="ibajayeats.linkpc.net" fill>
            <div className="relative h-full">
              <Image src="/showcase/ibajay-web.jpg" alt="IbajayEats website" fill sizes="700px" className="object-cover object-top" />
            </div>
          </BrowserFrame>
        </motion.div>
        <motion.div style={{ y: frontY, x: frontX, rotate: frontRot }} className="hidden md:block absolute -right-1 top-1/2 -translate-y-1/2 scale-[0.68] sm:right-2">
          <PhoneFrame>
            <CustomerHomeMock />
          </PhoneFrame>
        </motion.div>
      </div>
    );
  }

  if (slug === "school-voting-system") {
    return (
      <div className="relative flex h-full w-full items-center justify-center p-2">
        <motion.div style={{ y: backY }} className="h-full w-[94%] max-w-2xl scale-[0.96]">
          <BrowserFrame url="accvoting.onrender.com" fill>
            <div className="relative h-full">
              <Image src="/showcase/voting-live.jpg" alt="AccVote election system live site" fill sizes="700px" className="object-cover object-top" />
            </div>
          </BrowserFrame>
        </motion.div>
        <motion.div style={{ y: frontY, x: frontX, rotate: frontRot }} className="absolute bottom-2 right-1 w-36 sm:right-3 sm:w-44">
          <div className="relative rotate-[-3deg] border border-ink/10 bg-chalk px-3 pb-3 pt-6 shadow-card">
            <Tape color="#16A34A" pattern="dots" rotate={5} className="-top-4 left-4" centered={false} />
            <p className="font-mono text-[8px] uppercase tracking-widest text-ink/70">Ballot #7277</p>
            <p className="mt-0.5 text-sm font-extrabold text-teal">Cast &amp; verified ✓</p>
            <p className="font-mono text-[8px] text-ink/65">row-locked · csrf-safe</p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (slug === "iskolar") {
    return (
      <div className="relative flex h-full w-full items-center justify-center p-2">
        <motion.div style={{ y: backY }} className="h-full w-[82%] max-w-2xl scale-[0.9]">
          <BrowserFrame url="iskolar — DOST Region VI scholar portal" fill>
            <div className="relative h-full">
              <Image src="/showcase/iskolar-login.jpg" alt="iSkolar scholar portal" fill sizes="700px" className="object-cover object-top" />
            </div>
          </BrowserFrame>
        </motion.div>
        <motion.div style={{ y: frontY, x: frontX, rotate: frontRot }} className="hidden md:block absolute -right-1 top-1/2 -translate-y-1/2 scale-[0.66] sm:right-2">
          <PhoneFrame>
            <ScholarMock />
          </PhoneFrame>
        </motion.div>
      </div>
    );
  }

  if (slug === "procurement") {
    return (
      <div className="relative flex h-full w-full items-center justify-center p-2">
        <motion.div style={{ y: backY }} className="h-full w-[90%] max-w-2xl scale-[0.94]">
          <BrowserFrame url="DOST Aklan — Purchase Request (Appendix 60)" fill>
            <div className="relative h-full bg-[#d9d9de]">
              <Image src="/showcase/procurement-pr.jpg" alt="Government Purchase Request form generated by the system" fill sizes="700px" className="object-cover object-top" />
            </div>
          </BrowserFrame>
        </motion.div>
        <motion.div style={{ y: frontY, x: frontX, rotate: frontRot }} className="absolute bottom-2 right-1 w-36 sm:right-3 sm:w-44">
          <div className="relative rotate-[3deg] border border-ink/10 bg-chalk px-3 pb-3 pt-6 shadow-card">
            <Tape color="#C22460" pattern="stripes" rotate={-6} className="-top-4 left-5" centered={false} />
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#00c6ff] to-[#0072ff] text-[9px] font-black text-white">PR</span>
              <div>
                <p className="font-mono text-[8px] uppercase tracking-widest text-ink/70">PR № 2026-03-001</p>
                <p className="text-xs font-extrabold text-ink">Approved in-workflow</p>
              </div>
            </div>
            <div className="mt-2.5 space-y-1">
              {[
                { label: "E-signature", ok: true },
                { label: "Role-based access", ok: true },
                { label: "Printable govt forms", ok: true },
              ].map((r) => (
                <p key={r.label} className="flex items-center gap-1.5 text-[9px] font-semibold text-ink/75">
                  <span className="text-teal">✓</span> {r.label}
                </p>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (slug === "dtr-system") {
    return (
      <div className="relative flex h-full w-full items-center justify-center p-2">
        <motion.div style={{ y: backY }} className="h-full w-[96%] max-w-3xl scale-[0.88] overflow-hidden border border-ink/15 shadow-[0_24px_60px_rgba(33,29,25,0.35)]">
          <div className="flex h-full items-stretch">
            <div className="flex h-full w-full flex-col">
              <div className="flex shrink-0 items-center gap-2 border-b border-[#26303c] bg-[#060a0e] px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-2 font-mono text-[9px] text-[#8b98a5]">FRS DTR — Face Recognition Attendance</span>
              </div>
              <div className="min-h-0 flex-1">
                <DtrAppMock />
              </div>
            </div>
          </div>
        </motion.div>
        <motion.div style={{ y: frontY, x: frontX, rotate: frontRot }} className="absolute bottom-2 right-1 w-36 sm:right-3 sm:w-44">
          <div className="relative rotate-[-2deg] border border-ink/10 bg-chalk px-3 pb-3 pt-6 shadow-card">
            <Tape color="#3B82F6" pattern="dots" rotate={7} className="-top-4 left-5" centered={false} />
            <p className="font-mono text-[8px] uppercase tracking-widest text-ink/70">FRS DTR v2.0</p>
            <p className="mt-0.5 text-sm font-extrabold text-[#2E55C9]">Recognized · 96%</p>
            <p className="font-mono text-[8px] text-ink/65">YuNet + SFace · Excel reports</p>
          </div>
        </motion.div>
      </div>
    );
  }

  // blindspot — real app design: steel blue, cream eye brand, distance-aware boxes
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 p-2 sm:flex-row sm:gap-5">
      <motion.div style={{ y: backY, rotate: frontRot }} className="min-h-0 w-full flex-1 sm:h-full sm:w-auto sm:scale-[0.6]">
        <PhoneFrame fill>
          <BlindspotSplashMock />
        </PhoneFrame>
      </motion.div>
      <motion.div style={{ y: frontY, rotate: frontRot }} className="min-h-0 w-full flex-1 sm:h-full sm:w-auto sm:scale-[0.64]">
        <PhoneFrame fill>
          <BlindspotCameraMock />
        </PhoneFrame>
      </motion.div>
      <motion.div style={{ y: frontY, x: frontX }} className="hidden w-40 flex-col gap-2.5 sm:flex">
        <div className="relative rotate-[-2deg] border border-ink/10 bg-chalk px-3.5 pb-3 pt-6 shadow-card">
          <Tape color="#38618C" pattern="dots" rotate={-8} className="-top-4 left-4" centered={false} />
          <p className="font-mono text-[8px] uppercase tracking-widest text-ink/70">Live feedback</p>
          <p className="mt-0.5 text-xs font-extrabold text-ink">“Nearest: Person ~61 cm”</p>
          <p className="font-mono text-[8px] text-ink/65">TTS · distance-aware</p>
        </div>
        <div className="relative rotate-[2deg] border border-ink/10 bg-chalk px-3.5 pb-3 pt-6 shadow-card">
          <Tape color="#E4572E" pattern="stripes" rotate={6} className="-top-4 left-4" centered={false} />
          <p className="font-mono text-[8px] uppercase tracking-widest text-ink/70">Archive · Drive</p>
          <p className="mt-0.5 text-xs font-extrabold text-ink">v1.0 → v2.2 + docs</p>
          <p className="font-mono text-[8px] text-ink/65">APKs · research · manual</p>
        </div>
      </motion.div>
    </div>
  );
}
