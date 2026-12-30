"use client";
import { useEffect, useRef, useState } from "react";
import { Act } from "@/components/effects/Act";
import { Rise } from "@/components/effects/Motion";
import { TransitionLink } from "@/components/effects/PageTransition";
import { Camera, Scene } from "@/components/effects/Scene";
import { scene } from "@/data/media";
import { getProject } from "@/data/projects";
import { technologies } from "@/data/technologies";
import { origin } from "@/lib/camera";
import { SplitText } from "@/lib/gsap";

/** Every tool is a word large enough to press. Pressing keeps it, pointing at it previews it. The panel says where it was used, never how well. */
export function Technologies() {
  const [pinned, setPinned] = useState("React");
  const [preview, setPreview] = useState<string | null>(null);
  const [byHand, setByHand] = useState(true);
  const list = useRef<HTMLDivElement>(null);
  const active = preview ?? pinned;
  const group = technologies.find((g) => g.items.some((t) => t.name === active))!;
  const tech = group.items.find((t) => t.name === active)!;

  /* Without a mouse there is nothing to point with, so the word that passes below the panel is the selected one. */
  useEffect(() => {
    const el = list.current;
    if (!el || !matchMedia("(hover: none)").matches) return;
    const io = new IntersectionObserver((entries) => {
      const passing = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      if (passing[0]) { setPinned(passing[0].textContent!); setByHand(false); }
    }, { rootMargin: "-62% 0px -37% 0px" });
    el.querySelectorAll("button").forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  return (
    <section id="technologies" tabIndex={-1} aria-labelledby="technologies-title" className="scenes outline-none">
      <TechnologiesOpener />
      <div className="sheet over pt-16 pb-24 lg:pt-28 lg:pb-36"><div className="shell">
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-12">
          <div ref={list} className="max-lg:order-2 lg:col-span-8"><Rise as="dl">
            {technologies.map((g) => (
              <div key={g.name} className="grid gap-x-8 gap-y-3 border-t border-line py-6 sm:grid-cols-[7.5rem_1fr] lg:py-8">
                <dt className="pt-2 text-sm text-mute">{g.name}</dt>
                <dd className="flex flex-wrap gap-x-7 gap-y-1">
                  {g.items.map((t) => (
                    <button
                      key={t.name} type="button" aria-pressed={t.name === active}
                      onClick={() => { setPinned(t.name); setByHand(true); }}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setPreview(t.name)}
                      onPointerLeave={() => setPreview(null)}
                      className="min-h-11 scroll-mt-96 font-head lg:scroll-mt-24 text-[clamp(1.7rem,3.7vw,4rem)] leading-[1.12] font-medium tracking-[-0.045em] text-ink/80 transition-colors duration-300 hover:text-ink aria-pressed:text-amber"
                    >{t.name}</button>
                  ))}
                </dd>
              </div>
            ))}
          </Rise></div>
          <div className="sticky top-16 z-10 -mx-5 self-start max-lg:order-1 bg-void/95 px-5 py-4 lg:top-28 lg:col-span-4 lg:mx-0 lg:p-0">
            <div aria-live={byHand ? "polite" : "off"} className="rounded-(--radius-frame) border border-line min-h-56 bg-deep p-5 lg:min-h-80 lg:p-8">
              <p className="text-sm text-amber">{group.name}</p>
              <h3 className="mt-1 text-2xl font-medium tracking-[-0.04em] lg:mt-3 lg:text-5xl">{tech.name}</h3>
              <p className="mt-2 leading-relaxed text-ink/85 max-lg:text-sm lg:mt-5">{tech.note}</p>
              {tech.usedIn.length > 0 && (
                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 max-lg:text-sm lg:mt-8">
                  <span className="text-mute lg:w-full">Used in</span>
                  {tech.usedIn.map((slug) => <TransitionLink key={slug} href={`/projects/${slug}`} className="wire font-head font-medium">{getProject(slug)!.title}</TransitionLink>)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div></div>
    </section>
  );
}

/** A flight over a field of mirrors, before the list of tools slides over it. */
function TechnologiesOpener() {
  return (
    <Act
      as="article" label="Technologies" score="tech" cut="iris" from={scene("tech").iris} next="sheet" hold={0.8}
      play={(tl, stage, at) => {
        const split = SplitText.create("#technologies-title", { type: "lines,words", wordsClass: "glyph", mask: "lines", linesClass: "line" });
        tl.fromTo("[data-cam]", { scale: 1.02, transformOrigin: () => origin("tech", stage) }, { scale: 1.9, duration: at.end, ease: "power1.in" }, 0)
          .from(split.words, { yPercent: 115, stagger: 0.05, duration: 0.35, ease: "power3.out" }, 0.55);
        return () => split.revert();
      }}
    >
      <Camera><Scene name="tech" /></Camera>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#08090b,transparent_30%,rgb(8_12_13/0.2)_50%,rgb(8_12_13/0.85))]" />
      <div data-text className="shell relative flex min-h-svh items-end pt-28 pb-24">
        <h2 id="technologies-title" className="headline text-[clamp(3.2rem,calc(var(--u)*11),13.5rem)]">The tools behind the ideas.</h2>
      </div>
    </Act>
  );
}
