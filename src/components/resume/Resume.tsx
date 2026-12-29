import { ArrowUpRight, Download } from "lucide-react";
import { Aperture, Rise, SplitHeading } from "@/components/effects/Motion";
import { Scene } from "@/components/effects/Scene";
import { profile, resume } from "@/data/profile";

export function Resume() {
  return (
    <section id="resume" tabIndex={-1} aria-labelledby="resume-title" className="relative z-10 overflow-clip bg-void outline-none">
      <Aperture className="absolute! inset-0" drift={5}><div aria-hidden="true" className="h-full"><Scene name="resume" /></div></Aperture>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#08090b,transparent_18%,transparent_80%,#08090b)]" />
      <div className="shell relative flex min-h-[115svh] flex-col justify-between gap-20 py-24 lg:py-32">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
          <SplitHeading id="resume-title" className="headline">Resume.</SplitHeading>
          <a href={profile.resume} download="Purvajit-Patil-Resume.pdf" className="btn btn-solid lg:mb-3">Download PDF<Download size={16} className="down" aria-hidden="true" /></a>
        </div>
        <div className="relative before:absolute before:-inset-x-[50vw] before:-top-28 before:-bottom-40 before:bg-[linear-gradient(to_top,rgb(8_9_11/0.9)_55%,transparent)]">
        <Rise as="ul" className="relative grid gap-x-10 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {resume.map((r) => (
            <li key={r.label} className="border-t border-ink/40 pt-5">
              <p className="flex justify-between gap-4 text-sm text-ink/85"><span>{r.label}</span><span>{r.note}</span></p>
              <h3 className="mt-6 text-2xl leading-tight font-medium tracking-[-0.03em]">{r.title}</h3>
              <p className="mt-3 leading-relaxed text-ink/85">{r.text}</p>
              {"link" in r && <a href={r.link.href} target="_blank" rel="noreferrer" className="wire mt-4 inline-flex items-center gap-1 text-sm">{r.link.label}<ArrowUpRight size={14} aria-hidden="true" /></a>}
            </li>
          ))}
        </Rise>
        </div>
      </div>
    </section>
  );
}
