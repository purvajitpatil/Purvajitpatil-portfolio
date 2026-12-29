import { ReadAlong, SplitHeading } from "@/components/effects/Motion";
import { featured } from "@/data/projects";
import { ProjectCard } from "./ProjectCard";
import { ProjectIndex } from "./ProjectIndex";

export function Projects() {
  return (
    <section id="projects" tabIndex={-1} aria-labelledby="projects-title" className="relative overflow-clip py-24 outline-none lg:py-36">
      {/* Light leak from the city behind the first showcase */}
      <div aria-hidden="true" className="absolute -top-20 -right-[20vw] h-[70rem] w-[70vw] bg-[radial-gradient(closest-side,rgb(255_106_54/0.16),transparent)]" />
      <div className="shell relative">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <SplitHeading id="projects-title" className="headline">Selected<br />works.</SplitHeading>
          <ReadAlong className="lead max-w-sm lg:pb-3">Ideas engineered into experiences.</ReadAlong>
        </div>
        <div className="mt-16 space-y-28 lg:mt-24 lg:space-y-48">
          {featured.map((p, i) => <ProjectCard key={p.slug} project={p} index={i} />)}
        </div>
        <div className="mt-28 lg:mt-48"><ProjectIndex /></div>
      </div>
    </section>
  );
}
