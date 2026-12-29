import { SplitHeading } from "@/components/effects/Motion";
import { Constellation } from "./Constellation";

export function Skills() {
  return (
    <section id="skills" tabIndex={-1} aria-labelledby="skills-title" className="shell py-24 outline-none lg:py-36">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SplitHeading id="skills-title" className="headline">The technology<br />stack.</SplitHeading>
        <p className="lead max-w-sm lg:pb-3">Tools are instruments.<br />Ideas are the architecture.</p>
      </div>
      <Constellation />
    </section>
  );
}
