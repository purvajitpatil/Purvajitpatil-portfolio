import { Rise, SplitHeading } from "@/components/effects/Motion";
import { ProjectIndex } from "./ProjectIndex";
import { WorkPair } from "./WorkPair";
import { WorkTervi } from "./WorkTervi";
import { WorkWeather } from "./WorkWeather";

export function Projects() {
  return (
    <section id="projects" tabIndex={-1} aria-labelledby="projects-title" className="relative z-10 overflow-clip bg-void outline-none">
      <div className="shell grid items-end gap-x-12 gap-y-6 pt-10 pb-14 lg:grid-cols-12 lg:pb-20">
        <SplitHeading id="projects-title" className="headline lg:col-span-9">Selected<br />works.</SplitHeading>
        <Rise className="lg:col-span-3 lg:pb-3"><p className="lead text-ink/85">A collection of ideas, experiments and digital products.</p><p className="mt-3 text-mute">Nine projects, all with public code. Three have a live site.</p></Rise>
      </div>
      <div className="space-y-32 lg:space-y-52">
        <WorkWeather />
        <WorkTervi />
        <WorkPair />
        <div className="shell pb-28 lg:pb-44"><ProjectIndex /></div>
      </div>
    </section>
  );
}
