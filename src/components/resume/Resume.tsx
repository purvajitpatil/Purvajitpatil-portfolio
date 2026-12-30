"use client";
import { ArrowUpRight, Download } from "lucide-react";
import { Act } from "@/components/effects/Act";
import { Camera, Scene } from "@/components/effects/Scene";
import { scene } from "@/data/media";
import { profile, resume } from "@/data/profile";
import { origin } from "@/lib/camera";
import { SplitText } from "@/lib/gsap";

/** The archive: the camera walks down the aisle while the records come out of the drawers. */
export function Resume() {
  return (
    <Act
      id="resume" labelledBy="resume-title" score="resume" cut="iris" from={scene("resume").iris} hold={1.7} rest={0.6}
      play={(tl, stage, at) => {
        const split = SplitText.create("#resume-title", { type: "chars", aria: "auto" });
        tl.fromTo("[data-cam]", { scale: 1, transformOrigin: () => origin("resume", stage) }, { scale: 1.6, duration: at.end, ease: "power1.inOut" }, 0)
          .from(split.chars, { yPercent: 110, stagger: 0.04, duration: 0.35, ease: "power3.out" }, 0.5)
          .from("[data-shade]", { opacity: 0, duration: 0.4 }, 0.8)
          .from("[data-line]", { y: "70svh", opacity: 0, stagger: 0.13, duration: 0.5, ease: "power2.out" }, 0.75);
        return () => split.revert();
      }}
    >
      <Camera><Scene name="resume" /></Camera>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(8_7_5/0.85),transparent_40%)]" />
      <div data-shade aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_7_5/0.94)_26%,rgb(8_7_5/0.62)_46%,transparent_64%)]" />
      <div data-text className="shell relative flex min-h-svh flex-col justify-between gap-6 pt-20 pb-8 lg:pt-24 lg:pb-14">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <h2 id="resume-title" className="overflow-clip font-head text-[clamp(4rem,calc(var(--u)*16),19rem)] leading-[0.86] font-medium tracking-[-0.07em] uppercase">Resume</h2>
          <a data-line href={profile.resume} download="Purvajit-Patil-Resume.pdf" className="btn btn-solid lg:mb-5">Download PDF<Download size={16} className="down" aria-hidden="true" /></a>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-6 lg:gap-x-10 xl:grid-cols-4">
          {resume.map((r) => (
            <li key={r.label} data-line className="border-t border-ink/50 pt-3 lg:pt-5">
              <p className="flex flex-wrap justify-between gap-x-4 text-xs text-ink/85 lg:text-sm"><span>{r.label}</span><span>{r.note}</span></p>
              <h3 className="mt-3 text-lg leading-tight font-medium tracking-[-0.03em] lg:mt-6 lg:text-[1.75rem]">{r.title}</h3>
              <p className="mt-2 text-ink/85 max-lg:text-xs lg:mt-3 lg:leading-relaxed">{r.text}</p>
              {"link" in r && <a href={r.link.href} target="_blank" rel="noreferrer" className="wire mt-2 inline-flex items-center gap-1 text-xs lg:mt-4 lg:text-sm">{r.link.label}<ArrowUpRight size={14} aria-hidden="true" /></a>}
            </li>
          ))}
        </ul>
      </div>
    </Act>
  );
}
