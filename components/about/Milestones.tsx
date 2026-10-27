import { milestones } from "@/lib/data";
import Image from "next/image";
import Eyebrow from "../Eyebrow";
import Reveal from "../Reveal";
import { Polaroid, Pin, TornEdge } from "../collage/CollageKit";

/** Uneven tilts so the band reads as pinned prints, not a grid. */
const ROTATIONS = [-1.6, 1.2, -0.9, 1.5];

export default function Milestones() {
  return (
    <section id="milestones" className="relative bg-chalk/90 px-6 py-28 lg:px-10">
      <TornEdge fill="rgb(var(--c-chalk))" className="-top-6 h-6 w-full" />
      <div className="dot-grid-faint pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow
            label="Milestones"
            title="A few moments worth keeping."
            mark="keeping."
            accent="#C22460"
          />
        </Reveal>

        <div className="mt-14 grid grid-cols-1 items-start gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {milestones.map((m, i) => (
            <Reveal key={m.image} delay={0.05 + i * 0.05} className={m.span}>
              <div className="relative">
                <Pin color="#d7263d" className="left-1/2 top-0" />
                <Polaroid
                  rotate={ROTATIONS[i % ROTATIONS.length]}
                  tapeColor={m.tape}
                  tapePattern={i % 2 ? "dots" : "stripes"}
                  caption={m.caption}
                  mediaClassName="aspect-[16/10]"
                  className="w-full transition-transform duration-500 hover:rotate-0"
                >
                  <Image
                    src={m.image}
                    alt={m.caption}
                    fill
                    sizes="(min-width: 1024px) 700px, (min-width: 640px) 45vw, 92vw"
                    className="object-cover"
                  />
                </Polaroid>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
