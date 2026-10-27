"use client";

import { useEffect, useState } from "react";
import { profile } from "@/lib/data";
import { MapPin, Clock, Compass, Plane } from "lucide-react";
import Reveal from "../Reveal";
import Eyebrow from "../Eyebrow";
import { Doodle, Pin, Tape } from "../collage/CollageKit";
import PhilippinesMap from "./PhilippinesMap";

const timeFormatter = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function LocalTime() {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setNow(timeFormatter.format(new Date()));
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="font-bold text-ink">{now ?? "—"}</span>
  );
}

export default function LocationBand() {
  return (
    <section id="location" className="relative bg-paper/90 px-6 py-28 lg:px-10">
      <div className="dot-grid-faint pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow
            label="Location"
            title="A small pin on a big map."
            mark="big map."
            accent="#E4572E"
          />
        </Reveal>

        <div className="mt-14 grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal delay={0.06} className="min-w-0 lg:col-span-5">
            <div className="flex items-center gap-3">
              <MapPin size={20} className="shrink-0 text-coral" />
              <h3 className="font-display text-2xl leading-tight text-ink sm:text-3xl">
                {profile.location}
              </h3>
            </div>
            <p className="mt-5 leading-relaxed text-ink/75">
              Home is a quiet town on the west coast of Panay. The commute is a
              short walk, the internet is finally decent, and the work goes out
              to whoever needs it — wherever you are.
            </p>

            <dl className="mt-9 space-y-4">
              {[
                {
                  icon: Compass,
                  label: "Coordinates",
                  value: "11.822° N, 122.127° E",
                },
                {
                  icon: Clock,
                  label: "Timezone",
                  value: "UTC+8 · Philippine Time",
                },
                {
                  icon: Plane,
                  label: "Working style",
                  value: "Remote · async-friendly · overlaps your hours",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center gap-4 border-b border-dashed border-ink/20 pb-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink/15 bg-chalk text-coral">
                    <row.icon size={16} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink/50">
                      {row.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-ink/85">{row.value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <p className="mt-7 -rotate-1 font-hand text-2xl leading-snug text-ink/65">
              it&apos;s <LocalTime /> here right now — a good time to say hi
            </p>
          </Reveal>

          <Reveal delay={0.12} className="min-w-0 lg:col-span-7">
            <div className="relative rotate-[0.8deg] border border-line bg-chalk p-3 shadow-card sm:p-4">
              <Tape color="#0E7C7B" pattern="stripes" rotate={-3} className="-top-4 left-10" centered={false} />
              <Pin color="#E4572E" className="right-10 top-0" />

              <div className="flex items-center justify-between gap-3 px-1 pb-2 pt-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-ink/55">
                  fig. 04 — the archipelago
                </p>
                <span className="font-hand text-xl text-coral">drag to spin</span>
              </div>

              <div className="dot-grid-faint relative overflow-hidden border border-line bg-paper">
                <PhilippinesMap />
              </div>

              <p className="px-1 pb-1 pt-3 text-center font-hand text-xl leading-snug text-ink/60">
                Panay is the yellow island — the coral pin is home
              </p>
            </div>

            <div className="mt-6 flex items-center justify-center gap-3">
              <Doodle kind="squiggle" className="h-4 w-20 text-coral/30" strokeWidth={2} />
              <span className="font-mono text-[11px] text-ink/55">
                arrow keys rotate too · + / − to zoom
              </span>
              <Doodle kind="squiggle" className="h-4 w-20 -scale-x-100 text-coral/30" strokeWidth={2} />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
