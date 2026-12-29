import { Aperture } from "@/components/effects/Motion";
import { getProject, type Project } from "@/data/projects";
import { StatusTag } from "./StatusTag";
import { Links, Screen, Stack, Stage, Title } from "./Work";

function Info({ project: p, number }: { project: Project; number: string }) {
  return (
    <div className="mt-8 lg:mt-10">
      <div className="flex items-end justify-between gap-6">
        <Title project={p} className="font-head text-[clamp(2.4rem,5vw,5.5rem)] leading-[0.9] font-medium tracking-[-0.05em]" />
        <p aria-hidden="true" className="numeral text-[clamp(3.5rem,7vw,8rem)] text-ink/45">{number}</p>
      </div>
      <div data-in className="mt-6 max-w-xl space-y-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm"><span className="text-ink/85">{p.category}</span><StatusTag status={p.status} /></div>
        <p className="lead">{p.tagline}</p>
        <p className="leading-relaxed text-ink/85">{p.description}</p>
        <Stack project={p} />
        <Links project={p} />
      </div>
    </div>
  );
}

/** 03 and 04. Two rooms of different height: one cold and exact, one warm and inhabited. */
export function WorkPair() {
  const trust = getProject("ue-trust")!;
  const resort = getProject("smart-resort-360")!;
  const phone = resort.shots.find((s) => s.src.includes("guest-assistant"));
  return (
    <div className="shell grid gap-x-16 gap-y-28 lg:grid-cols-12">
      <Stage label={trust.title} className="lg:col-span-7">
        <Aperture className="rounded-(--radius-frame)" drift={0}>
          <div className="bg-[radial-gradient(ellipse_at_80%_0%,rgb(108_141_166/0.45),transparent_60%),linear-gradient(#111417,#08090b)] p-[7%] pb-0">
            <Screen project={trust} sizes="(min-width: 1024px) 50vw, 86vw" ratio="5 / 4" className="rounded-b-none" crop={{ objectFit: "cover", transform: "scale(1.95)", transformOrigin: "35% 60%" }} />
          </div>
        </Aperture>
        <Info project={trust} number="03" />
      </Stage>
      <Stage label={resort.title} className="lg:col-span-5 lg:pt-24">
        <Aperture className="rounded-(--radius-frame)" drift={0}>
          <div className="relative aspect-4/5 bg-[radial-gradient(ellipse_at_20%_10%,rgb(236_163_91/0.65),rgb(201_109_57/0.35)_45%,transparent_78%),linear-gradient(#181d21,#08090b)]">
            <div data-depth="22" className="absolute top-[13%] left-[19%] w-[62%]"><Screen project={resort} shot={phone} sizes="(min-width: 1024px) 24vw, 58vw" ratio="1 / 1.9" /></div>
          </div>
        </Aperture>
        <Info project={resort} number="04" />
      </Stage>
    </div>
  );
}
