import type { CSSProperties } from "react";
import { personalProjects } from "@/lib/data";
import Eyebrow from "../Eyebrow";
import Reveal from "../Reveal";
import { TornEdge } from "../collage/CollageKit";
import ProjectCard from "./ProjectCard";

/** Uneven card tilts — fixed values so the server and client agree. */
const TILTS = [-1.4, 1.1, -0.9, 1.5, -1.2, 0.8, -1.7];

/** Editorial rhythm on desktop: 7+5 / 5+7 / 4+4+4. */
const SPANS = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-7",
  "lg:col-span-4",
  "lg:col-span-4",
  "sm:col-span-2 lg:col-span-4",
];

/** Cork: layered speckles over a warm tan — no image asset needed. */
const CORK: CSSProperties = {
  backgroundColor: "#c9a578",
  backgroundImage:
    "radial-gradient(rgba(88,60,36,0.22) 1px, transparent 1.2px)," +
    "radial-gradient(rgba(255,250,238,0.22) 1px, transparent 1.3px)," +
    "radial-gradient(rgba(120,84,50,0.12) 2.6px, transparent 2.9px)",
  backgroundSize: "7px 7px, 11px 11px, 23px 23px",
  backgroundPosition: "0 0, 4px 5px, 9px 3px",
};

/**
 * The corkboard of side projects. Same board, new life: every card plays a
 * recorded preview (see ProjectCard) so the board moves like a reel instead
 * of sitting on seven frozen screenshots.
 */
export default function SideProjects() {
  return (
    <section id="side-projects" className="relative bg-kraft/90 px-6 py-28 lg:px-10">
      <TornEdge fill="rgb(var(--c-kraft))" className="-top-6 h-6 w-full" />

      <div className="relative mx-auto max-w-7xl">
        <Eyebrow
          label="Side projects"
          title="Everything here is live."
          mark="live."
          accent="#0E7C7B"
        />

        <Reveal delay={0.06}>
          <p className="mb-10 max-w-xl -rotate-1 font-hand text-2xl leading-snug text-ink/60">
            seven experiments pinned to the corkboard — open any card to visit the real thing
          </p>
        </Reveal>

        {/* the corkboard */}
        <div
          className="relative rounded-[3px] border-[10px] border-[#4a382a] p-4 shadow-[0_26px_60px_rgba(33,29,25,0.28)] sm:p-6 lg:p-8"
          style={CORK}
        >
          {/* inner shadow so the board reads as a recessed frame */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 shadow-[inset_0_0_70px_rgba(74,45,24,0.38)]"
          />

          <div className="relative z-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {personalProjects.map((p, i) => (
              <Reveal key={p.slug} delay={0.04 + i * 0.04} className={SPANS[i]}>
                <div
                  className="transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-0"
                  style={{ transform: `rotate(${TILTS[i]}deg)` }}
                >
                  <ProjectCard project={p} index={i} />
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={0.1}>
          <p className="mt-8 font-hand text-xl text-ink/55">
            every one hand-built, no templates — more on{" "}
            <a
              href="https://github.com/Piyolo"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-coral decoration-2 underline-offset-4 transition-colors hover:text-coral-ink"
            >
              github
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
