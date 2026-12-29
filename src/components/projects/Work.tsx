"use client";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { SplitHeading } from "@/components/effects/Motion";
import { TransitionLink } from "@/components/effects/PageTransition";
import type { Project, Shot } from "@/data/projects";
import { useMotion } from "@/hooks/useMotion";
import { gsap, motion } from "@/lib/gsap";

/** A project screen that opens its case study. */
export function Screen({ project, shot = project.cover, sizes, className = "", ratio = "16 / 10", crop }: { project: Project; shot?: Shot; sizes: string; className?: string; ratio?: string; crop?: CSSProperties }) {
  return (
    <TransitionLink href={`/projects/${project.slug}`} data-cursor="view" tabIndex={-1} aria-hidden="true" className={`group frame block ${className}`}>
      <Image src={shot.src} alt="" width={shot.width} height={shot.height} sizes={sizes} quality={82} style={{ aspectRatio: ratio, ...crop }} className="w-full object-cover object-top saturate-[0.7] transition-[scale,filter] duration-1000 ease-out group-hover:scale-[1.04] group-hover:saturate-100" />
    </TransitionLink>
  );
}

/** The link stands outside the split text, so that it stays one link with one name. */
export function Title({ project: p, className }: { project: Project; className: string }) {
  return <h3 className={className}><TransitionLink href={`/projects/${p.slug}`} aria-label={p.title} className="block"><SplitHeading as="span" silent className="block">{p.title}</SplitHeading></TransitionLink></h3>;
}

export function Links({ project: p }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <TransitionLink href={`/projects/${p.slug}`} className="btn btn-solid">View project<span className="sr-only">: {p.title}</span><ArrowRight size={16} className="right" aria-hidden="true" /></TransitionLink>
      {p.live && <a href={p.live} target="_blank" rel="noreferrer" className="wire inline-flex items-center gap-1 font-head font-medium">Live site<span className="sr-only"> of {p.title}</span><ArrowUpRight size={15} aria-hidden="true" /></a>}
      <a href={p.repo} target="_blank" rel="noreferrer" className="wire inline-flex items-center gap-1 font-head font-medium">GitHub<span className="sr-only"> repository of {p.title}</span><ArrowUpRight size={15} aria-hidden="true" /></a>
    </div>
  );
}

export const Stack = ({ project, count = 7 }: { project: Project; count?: number }) => <p className="text-sm leading-relaxed text-mute">{project.stack.slice(0, count).join(", ")}</p>;

/** Depth inside a showcase: layers marked data-depth move at their own speed, data-tilt lies back until it arrives. */
export function Stage({ children, className = "", label }: { children: ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLElement>(null);
  useMotion(ref, (mm, el) => {
    mm.add(motion, () => {
      el.querySelectorAll<HTMLElement>("[data-depth]").forEach((layer) => {
        const by = Number(layer.dataset.depth);
        gsap.fromTo(layer, { y: by }, { y: -by, ease: "none", scrollTrigger: { trigger: layer.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
      el.querySelectorAll<HTMLElement>("[data-tilt]").forEach((layer) =>
        gsap.from(layer, { rotateX: 24, scale: 0.92, y: 90, transformPerspective: 1400, transformOrigin: "50% 100%", ease: "none", scrollTrigger: { trigger: layer, start: "top 100%", end: "top 35%", scrub: 0.5 } }));
      el.querySelectorAll<HTMLElement>("[data-in]").forEach((item) =>
        gsap.from(item, { y: 34, opacity: 0, scrollTrigger: { trigger: item, start: "top 90%", once: true } }));
    });
  });
  return <article ref={ref} aria-label={label} className={className}>{children}</article>;
}
