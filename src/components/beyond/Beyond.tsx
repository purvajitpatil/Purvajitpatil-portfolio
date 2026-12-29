"use client";
import Image from "next/image";
import { useRef } from "react";
import { ReadAlong, SplitHeading } from "@/components/effects/Motion";
import { beyond } from "@/data/profile";
import { useMotion } from "@/hooks/useMotion";
import { gsap, motion } from "@/lib/gsap";

export function Beyond() {
  const root = useRef<HTMLDivElement>(null);
  useMotion(root, (mm, el) => {
    mm.add(motion, () => {
      gsap.fromTo("[data-hall]", { clipPath: "inset(18% 12% 18% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top top", scrub: true } });
      gsap.fromTo("[data-hall] img", { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } });
    });
  });
  return (
    <section id="beyond" tabIndex={-1} aria-labelledby="beyond-title" className="relative outline-none">
      <div ref={root} className="relative">
        <div className="sticky top-0 h-svh overflow-hidden">
          <div data-hall className="absolute inset-0">
            <Image src="/images/hall.webp" alt="Illustration of a lone figure in a vast concrete hall lit by golden light reflected from water" fill sizes="100vw" className="object-cover object-[78%_50%]" />
            <div aria-hidden="true" className="absolute inset-0 bg-void/50 lg:bg-[linear-gradient(to_right,rgb(7_9_13/0.85),rgb(7_9_13/0.35)_60%,transparent)]" />
          </div>
        </div>
        <div className="shell relative -mt-[100svh]">
          <div className="flex min-h-svh items-center"><SplitHeading id="beyond-title" className="headline">More than<br />just code.</SplitHeading></div>
          <div className="max-w-2xl space-y-[28svh] pb-[30svh]">
            {beyond.map((b) => (
              <div key={b.title} className="bg-void/70 p-6 sm:p-8 lg:bg-transparent lg:p-0">
                <h3 className="font-head text-lg font-semibold text-amber">{b.title}</h3>
                <ReadAlong className="mt-4 font-head text-2xl leading-snug tracking-tight lg:text-4xl">{b.text}</ReadAlong>
                {"link" in b && <a href={b.link.href} target="_blank" rel="noreferrer" className="label wire mt-5 inline-block text-amber">{b.link.label}</a>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
