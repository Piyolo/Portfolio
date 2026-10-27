"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { idCard } from "@/lib/data";

/** Barcode bar widths in px — a fixed literal so the card looks the same everywhere. */
const BAR_WIDTHS = [2, 1, 3, 1, 2, 4, 1, 1, 3, 2, 1, 4, 2, 1];

const FIELDS: { label: string; value: string }[] = [
  { label: "Name", value: idCard.holder },
  { label: "Role", value: idCard.role },
  { label: "ID", value: idCard.id },
  { label: "Status", value: idCard.status },
  { label: "Location", value: idCard.location },
  { label: "Issued", value: idCard.issued },
  { label: "Clearance", value: idCard.clearance },
];

export default function IdCard() {
  const [unmasked, setUnmasked] = useState(false);
  const [coarse, setCoarse] = useState(false);

  useEffect(() => {
    setCoarse(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  return (
    <figure
      data-id-card
      className="relative w-full max-w-[340px] rotate-[-0.8deg] rounded-[3px] border border-ink/15 bg-chalk shadow-card"
    >
      {/* punched hole + lanyard loop */}
      <span
        aria-hidden
        className="absolute -left-1.5 -top-1.5 z-20 h-5 w-5 rounded-full bg-paper shadow-[inset_0_1px_3px_rgba(33,29,25,0.45)]"
      />
      <span
        aria-hidden
        className="absolute -left-3 -top-7 h-8 w-5 -rotate-[18deg] rounded-full border-2 border-ink/30"
      />

      {/* header bar */}
      <div className="flex items-start justify-between gap-3 bg-ink px-4 pb-2 pt-2.5 text-chalk">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em]">
            PILO MANGILOG
          </p>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.3em] text-chalk/60">
            SOFTWARE ENGINEER
          </p>
        </div>
        <span className="mt-0.5 shrink-0 border border-chalk/30 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.2em] text-chalk/70">
          Studio
        </span>
      </div>

      {/* photo frame — full-colour portrait; the Batman edit is the same
          photograph, pixel-aligned, so it cross-fades in on hover. */}
      <div
        data-photo-frame
        role="button"
        tabIndex={0}
        aria-label="Reveal the Batman portrait"
        aria-pressed={unmasked}
        onClick={() => setUnmasked((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setUnmasked((v) => !v);
          }
        }}
        className="group relative aspect-square w-full cursor-pointer overflow-hidden bg-ink/5 outline-none focus-visible:ring-2 focus-visible:ring-coral"
      >
        <Image
          src={idCard.photo}
          alt={`${idCard.holder} — staff portrait`}
          fill
          sizes="340px"
          className="object-cover object-center"
        />
        <Image
          data-masked-layer
          src={idCard.maskedPhoto}
          alt=""
          aria-hidden
          fill
          sizes="340px"
          className={`object-cover object-center transition-opacity duration-500 ${
            unmasked ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
          }`}
        />
        {/* lamination gloss */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent"
        />
      </div>

      <figcaption className="px-4 pt-1.5 text-center font-mono text-[8px] uppercase tracking-[0.2em] text-ink/45">
        {coarse ? "tap to unmask" : "hover to unmask"}
      </figcaption>

      {/* barcode strip */}
      <div aria-hidden className="flex h-6 items-end justify-center gap-[2px] px-4 pt-1.5">
        {BAR_WIDTHS.map((w, i) => (
          <span key={i} className="block bg-ink/70" style={{ width: `${w}px`, height: "100%" }} />
        ))}
      </div>

      {/* field rows */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-dashed border-ink/15 px-4 py-3">
        {FIELDS.map((f) => (
          <div key={f.label} className="min-w-0">
            <dt className="font-mono text-[8px] uppercase leading-[10px] tracking-[0.18em] text-ink/45">
              {f.label}
            </dt>
            <dd className="truncate text-[13px] font-bold leading-[17px] text-ink">{f.value}</dd>
          </div>
        ))}
      </dl>

      {/* footer strip */}
      <div className="bg-kraft px-4 py-1.5 text-center font-mono text-[8px] uppercase tracking-[0.18em] text-ink/60">
        Property of Aklan State University
      </div>
    </figure>
  );
}
