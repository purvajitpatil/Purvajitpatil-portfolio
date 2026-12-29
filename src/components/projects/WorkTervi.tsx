import { Aperture } from "@/components/effects/Motion";
import { Scene } from "@/components/effects/Scene";
import { getProject } from "@/data/projects";
import { StatusTag } from "./StatusTag";
import { Links, Screen, Stack, Stage, Title } from "./Work";

/** 02. Symmetry and precision: everything hangs on one axis, like an instrument. */
export function WorkTervi() {
  const p = getProject("tervi")!;
  return (
    <Stage label={p.title} className="shell">
      <div className="relative overflow-clip rounded-(--radius-sheet) border border-line bg-deep">
        <Aperture className="absolute! inset-0" drift={6}><div aria-hidden="true" className="h-full"><Scene name="finance" /></div></Aperture>
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgb(8_9_11/0.3),rgb(8_9_11/0.8)_75%),linear-gradient(transparent_55%,#08090b)]" />
        <div className="relative px-5 pt-12 pb-12 text-center lg:px-16 lg:pt-16 lg:pb-20">
          <div className="flex items-start justify-between text-left">
            <p aria-hidden="true" className="numeral text-[clamp(3.5rem,8vw,9rem)]">02</p>
            <div className="flex flex-col items-end gap-1 text-sm"><StatusTag status={p.status} /><span>{p.category}</span></div>
          </div>
          <Title project={p} className="mt-6 font-head text-[clamp(4.5rem,21vw,24rem)] leading-[0.78] font-medium tracking-[-0.075em] text-amber" />
          <p data-in className="mt-6 font-head text-[clamp(1.1rem,3.4vw,3.5rem)] leading-none font-medium tracking-[-0.03em] uppercase lg:mt-10">Global intelligence</p>
          <div data-tilt className="mx-auto mt-10 max-w-6xl lg:mt-12"><Screen project={p} sizes="(min-width: 1024px) 72vw, 86vw" /></div>
          <div data-in className="mx-auto mt-12 grid max-w-6xl gap-x-14 gap-y-6 text-left lg:grid-cols-[1.1fr_1fr]">
            <div><p className="lead">{p.tagline}</p><p className="mt-3 max-w-md leading-relaxed text-ink/85">A unified intelligence layer for global financial markets.</p></div>
            <div className="space-y-5"><p className="leading-relaxed text-ink/85">{p.statusNote}</p><Stack project={p} /><Links project={p} /></div>
          </div>
        </div>
      </div>
    </Stage>
  );
}
