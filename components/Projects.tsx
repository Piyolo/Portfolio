import { projects } from "@/lib/data";
import ProjectCard from "./ProjectCard";
import Eyebrow from "./Eyebrow";

export default function Projects() {
  return (
    <section id="work" className="bg-ink px-6 py-28 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Eyebrow
          label="Selected work"
          title="Systems I've designed, built, and shipped."
          mark="shipped."
        />
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
