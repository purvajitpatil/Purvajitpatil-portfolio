"use client";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/effects/PageTransition";
import { featured, moreRepositories, others } from "@/data/projects";
import { gsap, motionPointer } from "@/lib/gsap";
import { StatusTag } from "./StatusTag";

/** A list whose previews follow the pointer on desktop. On touch, each row carries its own picture. */
export function ProjectIndex() {
  const root = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(`${motionPointer} and (min-width: 1024px)`, () => {
      const x = gsap.quickTo(preview.current, "x", { duration: 0.7 });
      const y = gsap.quickTo(preview.current, "y", { duration: 0.7 });
      const move = (e: PointerEvent) => {
        const box = el.getBoundingClientRect();
        x(Math.min(e.clientX - box.left + 40, box.width - 440));
        y(e.clientY - box.top - 140);
      };
      el.addEventListener("pointermove", move);
      return () => el.removeEventListener("pointermove", move);
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="relative" onPointerLeave={() => setActive(-1)}>
      <h3 className="lead text-mute">More projects</h3>
      <ul className="mt-6 border-t border-line">
        {others.map((p, i) => (
          <li key={p.slug} className="border-b border-line" onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}>
            <TransitionLink href={`/projects/${p.slug}`} data-cursor="view" className="group grid items-center gap-x-8 gap-y-2 py-6 sm:grid-cols-[10rem_1fr] lg:grid-cols-[5rem_5fr_4fr_3rem_9rem] lg:py-7">
              <Image src={p.cover.src} alt="" width={480} height={300} sizes="(min-width: 640px) 10rem, 92vw" className="mb-2 aspect-16/10 w-full rounded-lg object-cover object-top sm:row-span-4 sm:mb-0 lg:hidden" />
              <span aria-hidden="true" className="font-head text-2xl text-mute tabular-nums max-lg:hidden">{String(featured.length + i + 1).padStart(2, "0")}</span>
              <span className="font-head text-3xl font-medium tracking-[-0.04em] transition-[translate,color] duration-500 group-hover:text-amber lg:text-5xl lg:group-hover:translate-x-3">{p.title}</span>
              <span className="text-ink/80">{p.tagline}</span>
              <span className="text-sm text-mute tabular-nums">{p.year}</span>
              <span className="lg:text-right"><StatusTag status={p.status} /></span>
            </TransitionLink>
          </li>
        ))}
      </ul>
      <p className="mt-10 max-w-4xl leading-loose text-mute">
        Also on GitHub:{" "}
        {moreRepositories.map((r, i) => (
          <span key={r.href}>
            <a href={r.href} target="_blank" rel="noreferrer" className="wire text-ink">{r.title}<ArrowUpRight size={14} className="ml-1 inline" aria-hidden="true" /></a>{" "}({r.note}){i < moreRepositories.length - 1 ? ", " : "."}
          </span>
        ))}
      </p>
      <div ref={preview} aria-hidden="true" className={`pointer-events-none absolute top-0 left-0 z-10 hidden aspect-16/10 w-[26rem] overflow-hidden rounded-(--radius-frame) bg-surface shadow-2xl transition-[opacity,clip-path] duration-500 lg:block ${active < 0 ? "opacity-0 [clip-path:inset(0_50%_0_50%)]" : "opacity-100 [clip-path:inset(0)]"}`}>
        {others.map((p, i) => (
          <Image key={p.slug} src={p.cover.src} alt="" width={832} height={520} sizes="26rem" className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${i === active ? "opacity-100" : "opacity-0"}`} />
        ))}
      </div>
    </div>
  );
}
