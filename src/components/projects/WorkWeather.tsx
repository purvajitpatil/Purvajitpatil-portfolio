import { Aperture } from "@/components/effects/Motion";
import { Scene } from "@/components/effects/Scene";
import { getProject } from "@/data/projects";
import { StatusTag } from "./StatusTag";
import { Links, Screen, Stack, Stage, Title } from "./Work";

/** 01. The dominant project: a whole sky with the product standing in it. */
export function WorkWeather() {
  const p = getProject("weathergpt")!;
  return (
    <Stage label={p.title}>
      <div className="relative">
        <Aperture className="absolute! inset-x-0 top-0 h-[min(100svh,64rem)] bg-deep" drift={7}>
          <div aria-hidden="true" className="h-full"><Scene name="weather" /></div>
        </Aperture>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[min(100svh,64rem)] bg-[linear-gradient(to_bottom,rgb(8_9_11/0.68),rgb(8_9_11/0.35)_50%,#08090b)]" />
        <div className="shell relative pt-14 lg:pt-20">
          <div className="grid items-end gap-x-12 gap-y-8 lg:grid-cols-12">
            <p aria-hidden="true" data-depth="40" className="numeral text-ink/45 lg:col-span-4">01</p>
            <div className="lg:col-span-8">
              <div data-in className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm"><span>{p.category}</span><StatusTag status={p.status} /></div>
              <Title project={p} className="mt-3 font-head text-[clamp(3rem,10.5vw,12rem)] leading-[0.86] font-medium tracking-[-0.06em]" />
            </div>
          </div>
          <div className="relative mt-8 lg:mt-8 lg:ml-[16.6%]">
            <div data-tilt><Screen project={p} sizes="(min-width: 1024px) 78vw, 92vw" /></div>
            <div data-depth="70" className="absolute bottom-[-2%] left-[-19%] w-[17%] max-lg:hidden"><Screen project={p} shot={p.shots.find((s) => s.width < s.height)} sizes="16vw" ratio="9 / 19" /></div>
          </div>
          <div data-in className="mt-10 grid gap-x-12 gap-y-6 lg:mt-20 lg:ml-[16.6%] lg:grid-cols-[1.1fr_1fr]">
            <p className="lead">{p.tagline}</p>
            <div className="space-y-5"><p className="leading-relaxed text-ink/85">{p.description}</p><Stack project={p} /><Links project={p} /></div>
          </div>
        </div>
      </div>
    </Stage>
  );
}
