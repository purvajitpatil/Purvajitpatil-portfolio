"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { SplitHeading } from "@/components/effects/Motion";
import { TransitionLink } from "@/components/effects/PageTransition";
import { StatusTag } from "@/components/projects/StatusTag";
import { projects } from "@/data/projects";
import { gsap } from "@/lib/gsap";

/* Opens on the second project, so there is something to pull from both sides. */
const START = 1;

/**
 * Drag with a mouse or finger, throw it, press a picture, use the buttons or the arrow keys.
 * The picture that comes to rest in the middle is the selected project.
 */
export function Gallery() {
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const select = useRef<(index: number) => void>(() => {});
  const goal = useRef(START);
  const [active, setActive] = useState(START);
  const current = projects[active]!;

  useEffect(() => {
    const box = frame.current, list = track.current;
    if (!box || !list) return;
    let alive = true;
    let cleanup = () => {};
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = [...list.children] as HTMLElement[];
    const last = items.length - 1;
    const pictures = items.map((li) => li.firstElementChild as HTMLElement);
    let index = START;
    const step = () => items[1]!.offsetLeft - items[0]!.offsetLeft;
    const x = () => Number(gsap.getProperty(list, "x"));
    const clamp = gsap.utils.clamp(0, last);
    /* Size and light depend on the distance to the middle, so the selection follows the hand. */
    const sync = () => {
      const position = -x() / step();
      pictures.forEach((p, i) => {
        const away = Math.min(1, Math.abs(i - position));
        gsap.set(p, { scale: 1 - away * 0.12, opacity: 1 - away * 0.55 });
      });
      const near = clamp(Math.round(position));
      if (near !== index) { index = near; setActive(near); }
    };
    select.current = (i) => {
      goal.current = clamp(i);
      gsap.to(list, { x: -goal.current * step(), duration: calm ? 0 : 0.9, ease: "power3.out", onUpdate: sync, onComplete: sync, overwrite: true });
    };

    void Promise.all([import("gsap/Draggable"), import("gsap/InertiaPlugin")]).then(([{ Draggable }, { InertiaPlugin }]) => {
      if (!alive) return;
      gsap.registerPlugin(Draggable, InertiaPlugin);
      const bounds = () => ({ minX: -last * step(), maxX: 0 });
      const [drag] = Draggable.create(list, {
        type: "x", bounds: bounds(), inertia: true, edgeResistance: 0.8, dragClickables: true, minimumMovement: 6,
        cursor: "grab", activeCursor: "grabbing", allowContextMenu: true, 
        snap: { x: (value: number) => -clamp(Math.round(-value / step())) * step() },
        maxDuration: calm ? 0.05 : 1.2, onDrag: sync, onThrowUpdate: sync, onDragEnd() { goal.current = clamp(Math.round(-this.endX / step())); }, onThrowComplete: sync,
        onPress() { gsap.killTweensOf(list); },
      });
      const ro = new ResizeObserver(() => { gsap.set(list, { x: -index * step() }); drag?.applyBounds(bounds()); sync(); });
      ro.observe(box);
      box.dataset.ready = "true";
      cleanup = () => { ro.disconnect(); drag?.kill(); };
    });
    gsap.set(list, { x: -START * step() });
    sync();
    return () => { alive = false; cleanup(); gsap.killTweensOf(list); };
  }, []);

  const go = useCallback((dir: number) => select.current(goal.current + dir), []);

  return (
    <section id="gallery" tabIndex={-1} aria-labelledby="gallery-title" className="relative z-10 overflow-clip bg-void py-24 outline-none lg:py-28">
      <div className="shell flex flex-wrap items-end justify-between gap-6">
        <SplitHeading id="gallery-title" className="font-head text-[clamp(2.4rem,5vw,5.5rem)] leading-[0.92] font-medium tracking-[-0.05em]">Drag. Stop. Select.</SplitHeading>
        <p className="text-ink/85">Nine projects, one at a time.</p>
      </div>
      <div
        ref={frame}
        role="group"
        aria-label="Project gallery. Use the left and right arrow keys to select."
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        }}
        data-cursor="drag"
        className="mt-10 [--tile:min(74vw,62rem,84svh)] lg:mt-12 lg:[--tile:min(52vw,64rem,84svh)]"
      >
        <ul ref={track} className="flex w-max touch-pan-y px-[calc((100vw-var(--tile))/2)] select-none">
          {projects.map((p, i) => (
            <li key={p.slug} className="w-(--tile)">
              <button type="button" tabIndex={-1} onClick={() => select.current(i)} aria-pressed={i === active} aria-label={`Select ${p.title}`} className="frame block w-full">
                <Image src={p.cover.src} alt="" width={p.cover.width} height={p.cover.height} draggable={false} sizes="(min-width: 1024px) 58vw, 80vw" className="pointer-events-none aspect-16/10 brightness-90 w-full object-cover object-top" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="shell mt-8 lg:mt-10">
        <div className="mx-auto grid max-w-5xl items-center gap-x-10 gap-y-6 md:grid-cols-[1fr_auto]">
          <div aria-live="polite" className="min-h-24">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <h3 className="font-head text-3xl font-medium tracking-[-0.04em] lg:text-5xl">{current.title}</h3>
              <StatusTag status={current.status} />
            </div>
            <p className="mt-2 text-ink/85">{current.tagline}</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(-1)} aria-disabled={active === 0} aria-label="Previous project" className="grid size-13 place-items-center rounded-full border border-ink/30 transition-colors hover:bg-ink hover:text-void aria-disabled:pointer-events-none aria-disabled:opacity-35"><ArrowLeft size={18} aria-hidden="true" /></button>
            <button type="button" onClick={() => go(1)} aria-disabled={active === projects.length - 1} aria-label="Next project" className="grid size-13 place-items-center rounded-full border border-ink/30 transition-colors hover:bg-ink hover:text-void aria-disabled:pointer-events-none aria-disabled:opacity-35"><ArrowRight size={18} aria-hidden="true" /></button>
            <TransitionLink href={`/projects/${current.slug}`} className="btn btn-solid ml-2">Open<span className="sr-only"> {current.title}</span><ArrowRight size={16} className="right" aria-hidden="true" /></TransitionLink>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-5xl items-center gap-5">
          <p className="font-head text-lg tabular-nums">{active + 1} / {projects.length}</p>
          <div className="flex flex-1 gap-1.5" aria-hidden="true">{projects.map((p, i) => <span key={p.slug} className={`h-0.5 flex-1 rounded-full transition-colors duration-500 ${i <= active ? "bg-amber" : "bg-ink/20"}`} />)}</div>
        </div>
      </div>
    </section>
  );
}
