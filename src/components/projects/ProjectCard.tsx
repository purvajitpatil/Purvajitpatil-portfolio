import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { Rise, Shutter } from "@/components/effects/Motion";
import { TransitionLink } from "@/components/effects/PageTransition";
import type { Project } from "@/data/projects";
import { StatusTag } from "./StatusTag";

export function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  const flip = index % 2 === 1;
  const href = `/projects/${p.slug}`;
  const amber = p.accent === "amber";
  return (
    <article className="group relative grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-10" style={{ "--finder": `var(--color-${p.accent})` } as React.CSSProperties}>
      <div className={`lg:col-span-8 ${flip ? "lg:order-2" : ""}`}>
        <TransitionLink href={href} data-cursor="view" tabIndex={-1} aria-hidden="true" className="finder block">
          <Shutter from={flip ? "bottom" : "left"} className="relative aspect-16/10 bg-surface">
            <Image src={p.cover.src} alt="" width={p.cover.width} height={p.cover.height} sizes="(min-width: 1024px) 62vw, 92vw" quality={82} className="h-full w-full object-cover object-top transition-transform duration-1000 ease-out group-hover:scale-105" />
          </Shutter>
          <span aria-hidden="true" className={`absolute inset-0 z-2 bg-linear-to-t opacity-30 transition-opacity duration-700 group-hover:opacity-0 ${amber ? "from-ember/30" : "from-blue/40"} to-transparent`} />
        </TransitionLink>
      </div>
      <Rise className={`lg:col-span-4 lg:pb-4 ${flip ? "lg:order-1" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="label text-mute">{p.category}</p>
          <StatusTag status={p.status} />
        </div>
        <h3 className="mt-4 text-[clamp(2.2rem,4.4vw,4.25rem)] leading-[0.95] font-semibold tracking-[-0.04em]">
          <TransitionLink href={href} className="transition-colors hover:text-amber">{p.title}</TransitionLink>
        </h3>
        <p className="lead mt-4">{p.tagline}</p>
        <p className="mt-4 leading-relaxed text-mute">{p.description}</p>
        <p className="mt-5 font-mono text-xs leading-relaxed text-ink/70">{p.stack.slice(0, 7).join(" · ")}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <TransitionLink href={href} className="btn btn-line">View project<span className="sr-only">: {p.title}</span><ArrowRight size={16} aria-hidden="true" /></TransitionLink>
          <a href={p.repo} target="_blank" rel="noreferrer" className="label wire">GitHub<span className="sr-only"> repository of {p.title}</span></a>
          {p.live && <a href={p.live} target="_blank" rel="noreferrer" className="label wire inline-flex items-center gap-1">Live<span className="sr-only"> version of {p.title}</span><ArrowUpRight size={14} aria-hidden="true" /></a>}
        </div>
      </Rise>
    </article>
  );
}
