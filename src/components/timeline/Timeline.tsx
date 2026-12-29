"use client";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { SplitHeading } from "@/components/effects/Motion";
import { TransitionLink } from "@/components/effects/PageTransition";
import { timeline } from "@/data/timeline";
import { useMotion } from "@/hooks/useMotion";
import { gsap, motion } from "@/lib/gsap";

export function Timeline() {
  const root = useRef<HTMLOListElement>(null);
  useMotion(root, (mm, el) => {
    mm.add(motion, () => {
      gsap.from("[data-rail]", { scaleY: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 65%", end: "bottom 65%", scrub: 0.5 } });
      el.querySelectorAll("[data-entry]").forEach((entry) => {
        const st = { trigger: entry, start: "top 72%", once: true };
        gsap.from(entry.querySelector("[data-mark]"), { scale: 0, duration: 0.6, ease: "back.out(3)", scrollTrigger: st });
        gsap.from(entry.querySelectorAll("[data-line]"), { x: 40, opacity: 0, stagger: 0.08, scrollTrigger: st });
      });
    });
  });

  return (
    <section id="journey" tabIndex={-1} aria-labelledby="journey-title" className="overflow-x-clip border-t border-line bg-[linear-gradient(#10151b,#07090d)] py-24 outline-none lg:py-36">
      <div className="shell grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SplitHeading id="journey-title" className="headline lg:text-[clamp(3rem,5.6vw,6rem)]">The journey<br />so far.</SplitHeading>
            <p className="mt-8 max-w-sm text-mute">Project dates are the first public commits on GitHub.</p>
          </div>
        </div>
        <ol ref={root} className="relative lg:col-span-7">
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[5px] w-px bg-line" />
          <span aria-hidden="true" data-rail className="absolute top-2 bottom-2 left-[5px] w-px origin-top bg-linear-to-b from-cyan to-amber" />
          {timeline.map((t) => (
            <li key={t.title} data-entry className="relative pb-16 pl-10 last:pb-0 sm:pl-14">
              <span aria-hidden="true" data-mark className="absolute top-2 left-0 size-[11px] rotate-45 border border-amber bg-void" />
              <p data-line className="label flex flex-wrap gap-x-4"><span className="text-amber">{t.date}</span><span className="text-mute">{t.kind}</span></p>
              <h3 data-line className="mt-3 text-2xl leading-tight font-semibold tracking-tight lg:text-4xl">{t.title}</h3>
              <p data-line className="mt-3 max-w-xl leading-relaxed text-ink/80">{t.text}</p>
              {t.links && (
                <p data-line className="mt-3 flex flex-wrap gap-x-6">
                  {t.links.map((l) => l.href.startsWith("/")
                    ? <TransitionLink key={l.href} href={l.href} className="label wire text-cyan">{l.label}<span className="sr-only">: {t.title}</span></TransitionLink>
                    : <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="label wire inline-flex items-center gap-1 text-cyan">{l.label}<ArrowUpRight size={14} aria-hidden="true" /></a>)}
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
