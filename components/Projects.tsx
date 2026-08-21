import { projects } from "@/lib/data";
import ProjectCard from "./ProjectCard";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";

export default function Projects() {
  return (
    <section id="work" className="mx-auto max-w-7xl px-6 py-24 lg:px-12">
      <Reveal>
        <Eyebrow label="Work" title="Systems I've designed, built, and shipped." />
      </Reveal>

      <div className="grid gap-6 sm:grid-cols-2">
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} />
        ))}
      </div>
    </section>
  );
}
