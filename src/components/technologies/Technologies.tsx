"use client";
import { useState } from "react";
import { Rise, SplitHeading } from "@/components/effects/Motion";
import { TransitionLink } from "@/components/effects/PageTransition";
import { getProject } from "@/data/projects";
import { technologies } from "@/data/technologies";

/** Every tool is a word large enough to press. Pressing keeps it, pointing at it previews it. The panel says where it was used, never how well. */
export function Technologies() {
  const [pinned, setPinned] = useState("React");
  const [preview, setPreview] = useState<string | null>(null);
  const active = preview ?? pinned;
  const group = technologies.find((g) => g.items.some((t) => t.name === active))!;
  const tech = group.items.find((t) => t.name === active)!;
  return (
    <section id="technologies" tabIndex={-1} aria-labelledby="technologies-title" className="relative z-10 bg-void py-24 outline-none lg:py-36">
      <div className="shell">
        <SplitHeading id="technologies-title" className="headline text-[clamp(2.6rem,7.4vw,8.5rem)]">The tools behind the ideas.</SplitHeading>
        <div className="mt-14 grid gap-x-16 gap-y-8 lg:mt-24 lg:grid-cols-12">
          <Rise as="dl" className="max-lg:order-2 lg:col-span-8">
            {technologies.map((g) => (
              <div key={g.name} className="grid gap-x-8 gap-y-3 border-t border-line py-6 sm:grid-cols-[7.5rem_1fr] lg:py-8">
                <dt className="pt-2 text-sm text-mute">{g.name}</dt>
                <dd className="flex flex-wrap gap-x-7 gap-y-1">
                  {g.items.map((t) => (
                    <button
                      key={t.name} type="button" aria-pressed={t.name === active}
                      onClick={() => setPinned(t.name)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setPreview(t.name)}
                      onPointerLeave={() => setPreview(null)}
                      className="min-h-11 scroll-mt-96 font-head lg:scroll-mt-24 text-[clamp(1.7rem,3.7vw,4rem)] leading-[1.12] font-medium tracking-[-0.045em] text-ink/60 transition-colors duration-300 hover:text-ink aria-pressed:text-amber"
                    >{t.name}</button>
                  ))}
                </dd>
              </div>
            ))}
          </Rise>
          <div className="sticky top-16 z-10 -mx-5 self-start max-lg:order-1 bg-void/95 px-5 py-4 lg:top-28 lg:col-span-4 lg:mx-0 lg:p-0">
            <div aria-live="polite" className="rounded-(--radius-frame) border border-line min-h-56 bg-deep p-5 lg:min-h-80 lg:p-8">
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
      </div>
    </section>
  );
}
