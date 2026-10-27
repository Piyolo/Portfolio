import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Doodle, Sticker, Tape, TornEdge } from "@/components/collage/CollageKit";
import { ROUTES } from "@/lib/routes";

export default function NotFound() {
  return (
    <main
      id="main"
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-paper px-6 py-24 text-ink"
    >
      <div className="dot-grid-faint pointer-events-none absolute inset-0" />
      <TornEdge fill="rgb(var(--c-paper))" className="-top-6 h-6 w-full" />

      {/* scattered scraps */}
      <Doodle
        kind="circle"
        stretch
        strokeWidth={1.4}
        className="pointer-events-none absolute -right-16 top-16 hidden h-64 w-64 text-mustard/30 lg:block"
      />
      <Doodle
        kind="squiggle"
        strokeWidth={2.4}
        className="pointer-events-none absolute -left-6 bottom-28 hidden h-14 w-44 -rotate-6 text-coral/25 lg:block"
      />
      <Doodle
        kind="star"
        filled
        className="anim-float pointer-events-none absolute left-[18%] top-[22%] h-8 w-8 text-teal/40"
      />

      <div className="relative rotate-[-1.5deg] border border-ink/10 bg-chalk px-9 pb-10 pt-12 text-center shadow-card">
        <Tape color="#F5B841" rotate={-4} className="-top-4 left-1/2" />
        <Sticker color="#E4572E" rotate={3} className="absolute -right-5 -top-5">
          page 404
        </Sticker>

        <p className="font-display text-7xl leading-none tracking-tight sm:text-8xl">
          TORN
          <br />
          <span className="mark-mustard">PAGE.</span>
        </p>

        <p className="mx-auto mt-6 max-w-sm font-hand text-2xl leading-snug text-ink/75">
          this one fell out of the scrapbook — the note was never taped in.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href={ROUTES.about}
            className="inline-flex items-center gap-2 bg-coral-deep px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-[#FFFDF7] shadow-sticker transition-all hover:-translate-y-1 hover:bg-[#A9371A] hover:shadow-[0_5px_0_rgba(33,29,25,0.85)]"
          >
            Back to the cover
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <Link
            href={ROUTES.work}
            className="inline-flex items-center gap-2 border-2 border-ink bg-chalk px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-ink shadow-sticker transition-all hover:-translate-y-1 hover:bg-mustard hover:text-marker"
          >
            See the work
          </Link>
          <Link
            href={ROUTES.contact}
            className="inline-flex items-center gap-2 border-2 border-ink bg-chalk px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-ink shadow-sticker transition-all hover:-translate-y-1 hover:bg-mustard hover:text-marker"
          >
            Get in touch
          </Link>
        </div>
      </div>

      <p className="mt-10 -rotate-1 font-mono text-[10px] uppercase tracking-[0.3em] text-ink/70">
        cut · pasted · shipped — but not this page
      </p>
    </main>
  );
}
