import type { Metadata } from "next";
import AboutLayout from "@/components/about/AboutLayout";
import AboutMe from "@/components/about/AboutMe";
import Experience from "@/components/about/Experience";
import Milestones from "@/components/about/Milestones";
import IdRail from "@/components/about/IdRail";
import { TornEdge } from "@/components/collage/CollageKit";

export const metadata: Metadata = {
  title: "About me",
  description:
    "Piolo V. Mangilog — software engineer, Cum Laude IT graduate. The ID badge, professional portrait, bio, experience, and milestones.",
};

/** About me page — the professional side. The ID badge with the real photo
 * lives here, pinned on the left while you scroll through the bio and
 * experience. At the very end, the Milestones pictures go full width and the
 * pinned ID steps aside. */
export default function AboutPage() {
  return (
    <AboutLayout>
      <section id="about" className="relative bg-chalk/90 px-6 pb-28 pt-16 lg:px-10">
        <TornEdge fill="rgb(var(--c-chalk))" className="-top-6 h-6 w-full" />
        <div className="relative mx-auto max-w-7xl">
          <div className="grid items-start gap-12 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-16">
            {/* ID badge — pinned on the left while scrolling the bio + experience,
                then steps aside for the Milestones pictures below. */}
            <aside className="lg:sticky lg:top-24">
              <IdRail />
            </aside>

            <div className="min-w-0">
              <AboutMe />
              <Experience />
            </div>
          </div>
        </div>
      </section>

      {/* Pictures at the end — full width, no pinned ID. */}
      <Milestones />
    </AboutLayout>
  );
}
