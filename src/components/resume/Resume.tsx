"use client";
import { ArrowUpRight, Download } from "lucide-react";
import { Act } from "@/components/effects/Act";
import { TransitionLink } from "@/components/effects/PageTransition";
import { Camera, Scene } from "@/components/effects/Scene";
import { scene } from "@/data/media";
import { profile, resume, type Entry } from "@/data/profile";
import { origin } from "@/lib/camera";
import { SplitText } from "@/lib/gsap";

const outside = { target: "_blank", rel: "noreferrer" } as const;

function Credit({ title, href, note, text, stack, links }: Entry) {
  return (
    <li>
      <p className="flex flex-wrap items-baseline justify-between gap-x-6">
        <span className="font-head text-xl leading-snug font-medium tracking-[-0.03em] lg:text-2xl">
          {!href ? title : href.startsWith("/")
            ? <TransitionLink href={href} className="wire">{title}</TransitionLink>
            : <a href={href} {...outside} className="wire inline-flex items-center gap-1">{title}<ArrowUpRight size={18} aria-hidden="true" /></a>}
        </span>
        {note && <span className="text-sm text-ink/75">{note}</span>}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-ink/85 lg:text-base">{text}</p>
      {stack && <p className="mt-1 text-sm text-ink/65">{stack}</p>}
      {links && <p className="mt-2 flex flex-wrap gap-x-6 text-sm">{links.map((l) => <a key={l.href} href={l.href} {...outside} className="wire inline-flex items-center gap-1">{l.label}<ArrowUpRight size={14} aria-hidden="true" /></a>)}</p>}
    </li>
  );
}

/** The resume as the credits of the film: they roll up next to the scene, and the buttons stay in their place. */
export function Resume() {
  return (
    <Act
      id="resume" labelledBy="resume-title" score="resume" cut="iris" from={scene("resume").iris} hold={3.2} rest={0.32} credits
      play={(tl, stage, at) => {
        const split = SplitText.create("#resume-title", { type: "chars", charsClass: "glyph", aria: "auto" });
        tl.fromTo("[data-cam]", { scale: 1, transformOrigin: () => origin("resume", stage) }, { scale: 1.6, duration: at.end, ease: "power1.inOut" }, 0)
          .from(split.chars, { yPercent: 110, stagger: 0.04, duration: 0.35, ease: "power3.out" }, 0.5)
          .from("[data-shade]", { opacity: 0, duration: 0.4 }, 0.8)
          .from("[data-line]", { y: "60svh", opacity: 0, stagger: 0.12, duration: 0.55, ease: "power2.out" }, 0.8);
        return () => split.revert();
      }}
    >
      <Camera><Scene name="resume" /></Camera>
      <div data-shade aria-hidden="true" className="absolute inset-0 max-lg:bg-[rgb(8_7_5/0.78)] lg:bg-[linear-gradient(to_right,rgb(8_7_5/0.95)_34%,rgb(8_7_5/0.84)_50%,rgb(8_7_5/0.45)_60%,rgb(8_7_5/0.1)_70%,transparent)]" />
      <div data-text className="shell relative min-h-svh pt-20 pb-16 lg:pt-24 lg:pb-20">
        <h2 id="resume-title" className="w-max overflow-clip font-head text-[clamp(4rem,calc(var(--u)*16),19rem)] phone:text-[24.4vw] leading-[0.86] font-medium tracking-[-0.07em] uppercase">Resume</h2>
        <div data-pin data-line className="mt-5 flex flex-wrap gap-3 lg:absolute lg:top-24 lg:right-(--pad) lg:mt-0">
          <a href={profile.resume} download="Purvajit-Patil-Resume.pdf" className="btn btn-solid">Download PDF<Download size={16} className="down" aria-hidden="true" /></a>
          <a href={profile.resume} {...outside} className="btn btn-line">Open PDF<ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
        <div className="mt-8 space-y-9 lg:mt-12 lg:w-[62%] lg:space-y-12 xl:w-[56%]">
          {resume.map((part) => (
            <section key={part.label} data-line className="gap-x-8 border-t border-ink/40 pt-4 sm:grid sm:grid-cols-[6.5rem_1fr]">
              <h3 className="mb-3 self-start font-sans text-sm leading-8 text-ink/75 sm:mb-0">{part.label}</h3>
              {part.entries && <ul className="space-y-6 lg:space-y-7">{part.entries.map((e) => <Credit key={e.title} {...e} />)}</ul>}
              {part.skills && (
                <dl className="grid gap-x-6 text-sm leading-relaxed lg:grid-cols-[10rem_1fr] lg:gap-y-3 lg:text-base lg:leading-relaxed">
                  {part.skills.map((s) => <div key={s.name} className="contents"><dt className="font-head font-medium lg:leading-[inherit]">{s.name}</dt><dd className="text-ink/85 max-lg:mb-3">{s.text}</dd></div>)}
                </dl>
              )}
            </section>
          ))}
        </div>
      </div>
      {/* The credits come out of the dark and go back into it. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 hidden h-24 bg-linear-to-b from-[rgb(8_7_5/0.92)] film:block" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 hidden h-20 w-full bg-linear-to-t from-[rgb(8_7_5/0.95)] film:block lg:w-[64%] lg:mask-r-from-75%" />
    </Act>
  );
}
