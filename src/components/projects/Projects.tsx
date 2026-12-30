import { Backdrop } from "@/components/effects/Backdrop";
import { ProjectIndex } from "./ProjectIndex";
import { Opener, Work } from "./Work";

export function Projects() {
  return (
    <section id="projects" tabIndex={-1} aria-labelledby="projects-title" className="scenes outline-none">
      <Opener />
      <Work slug="weathergpt" number="01" scene="weather" cut="iris" phone="mobile" />
      <Work slug="tervi" number="02" scene="finance" cut="iris" side="right" />
      <Work slug="ue-trust" number="03" scene="trust" cut="shutter" />
      <Work slug="smart-resort-360" number="04" scene="resort" cut="slit" side="right" phone="guest-assistant" />
      <div data-score="records" className="scenes">
        <Backdrop name="records" cut="shutter" tail={1.3} shade="bg-[linear-gradient(#000,rgb(8_5_2/0.72)_25%,rgb(8_5_2/0.74)_70%,#000)] lg:bg-[linear-gradient(#000,rgb(8_5_2/0.45)_25%,rgb(8_5_2/0.6)_70%,#000)]"><div className="shell flex min-h-svh flex-col justify-center py-28"><ProjectIndex /></div></Backdrop>
      </div>
    </section>
  );
}
