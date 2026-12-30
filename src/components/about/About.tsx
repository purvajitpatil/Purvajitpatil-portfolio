"use client";
import { Act } from "@/components/effects/Act";
import { Camera, Scene } from "@/components/effects/Scene";
import { portraitCaption } from "@/data/media";
import { about, facts, profile, socials } from "@/data/profile";
import { origin } from "@/lib/camera";
import { SplitText } from "@/lib/gsap";

/** Third shot: lights in the dark turn out to be a window, and then a room with somebody in it. */
export function About() {
  return (
    <Act
      id="about" labelledBy="about-title" score="about" cut="dissolve" hold={1.9} rest={0.72}
      play={(tl, stage, at) => {
        const title = SplitText.create("#about-title", { type: "lines,chars", charsClass: "glyph", mask: "lines", linesClass: "line" });
        tl.fromTo("[data-cam]", { scale: 4.4, transformOrigin: () => origin("about", stage) }, { scale: 1.02, duration: at.in + at.hold * 0.45, ease: "power2.out" }, 0)
          .from("[data-room]", { opacity: 0, duration: 0.5 }, 0.1)
          .from(title.chars, { yPercent: 115, stagger: 0.018, duration: 0.35, ease: "power3.out" }, 0.75)
          .from("[data-shade]", { opacity: 0, duration: 0.5 }, 1.2)
          .from("[data-line]", { y: 60, opacity: 0, stagger: 0.07, duration: 0.35, ease: "power2.out" }, 1.25)
          .to("[data-cam]", { scale: 1.16, duration: at.end - at.in - at.hold * 0.45, ease: "power1.in" }, at.in + at.hold * 0.45);
        return () => title.revert();
      }}
    >
      <Camera><div data-room className="absolute inset-0"><Scene name="about" /></div></Camera>
      <div data-shade aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgb(6_9_9/0.95)_40%,rgb(6_9_9/0.6)_75%,rgb(6_9_9/0.2))] lg:bg-[linear-gradient(to_left,rgb(6_9_9/0.94)_26%,rgb(6_9_9/0.62)_46%,transparent_68%),linear-gradient(to_top,rgb(6_9_9/0.85),transparent_38%)]" />
      {/* Wide: the text on the right and the headline below it. Wide and low: side by side. Narrow: one column. */}
      <div data-text className="shell relative grid min-h-svh content-end gap-x-10 gap-y-6 pt-20 pb-8 lg:grid-cols-[1fr_auto] lg:gap-y-8 lg:pb-14 low:grid-cols-[1fr_44%] low:items-end low:pt-16 low:pb-9">
        <h2 id="about-title" className="headline text-[clamp(2.9rem,calc(var(--u)*9.6),11.5rem)] max-sm:max-w-[5.6em] lg:order-2 low:order-1 low:max-w-[5.6em]">Beyond the code.</h2>
        <div className="lg:order-1 lg:col-span-2 lg:ml-auto lg:w-[44%] xl:w-[38%] low:order-2 low:col-span-1 low:w-full">
          <p data-line className="lead">{profile.intro}</p>
          <div className="mt-5 space-y-3 text-ink/85 max-lg:text-sm lg:mt-6">{about.map((p) => <p key={p} data-line className="leading-relaxed">{p}</p>)}</div>
          <dl data-line className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-t border-ink/30 pt-4 text-sm">
            {facts.map((f) => <div key={f.label} className="contents"><dt className="text-ink/65">{f.label}</dt><dd>{f.text}</dd></div>)}
          </dl>
          <ul data-line className="mt-5 flex flex-wrap gap-x-7 gap-y-2">
            {socials.slice(0, 2).map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="wire font-head font-medium">{s.label}</a></li>)}
            <li><a href={`mailto:${profile.email}`} className="wire font-head font-medium">Email</a></li>
          </ul>
        </div>
        <p data-line className="text-xs text-ink/70 lg:order-3 lg:self-end lg:pb-3 low:absolute low:right-(--pad) low:bottom-3 low:pb-0">{portraitCaption}</p>
      </div>
    </Act>
  );
}
