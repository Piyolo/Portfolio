import { projects } from "@/lib/data";
import ProjectCard from "./ProjectCard";
import Eyebrow from "./Eyebrow";

export default function Projects() {
  return (
    <section id="work" className="relative mx-auto max-w-7xl px-6 py-28 lg:px-12">
      <Eyebrow
        label="Work"
        title="Systems I've designed, built,"
        accent="and shipped."
      />
      <div className="grid gap-7 md:grid-cols-2">
        {projects.map((p) => (
          <ProjectCard key={p.slug} project={p} index={0} />
        ))}
      </div>
    </section>
  );
}
