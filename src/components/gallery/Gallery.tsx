"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { SplitHeading } from "@/components/effects/Motion";
import { TransitionLink } from "@/components/effects/PageTransition";
import { gallery } from "@/data/projects";
import { gsap } from "@/lib/gsap";

/** Drag with a mouse or finger, throw it, use the buttons or the arrow keys. */
export function Gallery() {
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const move = useRef<(dir: number) => void>(() => {});
  const reveal = useRef<(el: HTMLElement) => void>(() => {});

  useEffect(() => {
    const box = frame.current, list = track.current;
    if (!box || !list) return;
    let alive = true;
    let cleanup = () => {};
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const limit = () => Math.min(0, box.clientWidth - list.scrollWidth);
    const x = () => Number(gsap.getProperty(list, "x"));
    const items = [...list.children] as HTMLElement[];
    const sync = () => {
      const min = limit();
      const progress = min ? x() / min : 0;
      gsap.set(bar.current, { scaleX: 0.08 + progress * 0.92 });
      const near = Math.round(progress * (items.length - 1));
      if (counter.current) counter.current.textContent = String(near + 1);
    };
    const to = (value: number) => gsap.to(list, { x: gsap.utils.clamp(limit(), 0, value), duration: calm ? 0 : 0.8, onUpdate: sync, onComplete: sync, overwrite: true });

    move.current = (dir) => {
      const now = -x();
      const starts = items.map((el) => el.offsetLeft);
      const target = dir > 0 ? starts.find((s) => s > now + 8) : [...starts].reverse().find((s) => s < now - 8);
      to(-(target ?? (dir > 0 ? list.scrollWidth : 0)));
    };
    reveal.current = (el) => {
      box.scrollLeft = 0;
      const left = el.offsetLeft + x(), right = left + el.offsetWidth;
      if (left < 0 || right > box.clientWidth) to(-el.offsetLeft);
    };

    void Promise.all([import("gsap/Draggable"), import("gsap/InertiaPlugin")]).then(([{ Draggable }, { InertiaPlugin }]) => {
      if (!alive) return;
      gsap.registerPlugin(Draggable, InertiaPlugin);
      const [drag] = Draggable.create(list, {
        type: "x", bounds: { minX: limit(), maxX: 0 }, inertia: !calm, edgeResistance: 0.8, dragClickables: true, minimumMovement: 6,
        cursor: "grab", activeCursor: "grabbing", allowContextMenu: true, onDrag: sync, onThrowUpdate: sync,
        onPress() { gsap.killTweensOf(list); },
      });
      const resize = () => { drag?.applyBounds({ minX: limit(), maxX: 0 }); sync(); };
      const ro = new ResizeObserver(resize);
      ro.observe(box);
      box.dataset.ready = "true";
      cleanup = () => { ro.disconnect(); drag?.kill(); };
    });
    sync();
    return () => { alive = false; cleanup(); };
  }, []);

  return (
    <section id="gallery" tabIndex={-1} aria-labelledby="gallery-title" className="overflow-clip border-y border-line bg-deep py-24 outline-none lg:py-32">
      <div className="shell flex flex-wrap items-end justify-between gap-6">
        <SplitHeading id="gallery-title" className="headline">Frames.</SplitHeading>
        <p className="lead max-w-sm lg:pb-3">Screens from the projects, and artwork made for this site.</p>
      </div>
      <div className="shell mt-14">
        <div
          ref={frame}
          role="group"
          aria-label="Gallery. Use the left and right arrow keys to move."
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); move.current(1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); move.current(-1); }
          }}
          data-cursor="drag"
        >
          <ul ref={track} className="flex w-max touch-pan-y gap-5 select-none lg:gap-8">
            {gallery.map((g) => {
              const picture = (
                <>
                  <div className="relative h-[min(56svh,max(19rem,34vw))] overflow-hidden bg-surface" style={{ aspectRatio: g.ratio }}>
                    <Image src={g.src} alt={g.alt} fill draggable={false} sizes="(min-width: 1024px) 60vw, 90vw" className="object-cover object-top transition-transform duration-1000 ease-out group-hover:scale-105" />
                  </div>
                  <span className="mt-4 flex w-0 min-w-full flex-wrap justify-between gap-x-6"><span className="font-head text-lg font-medium">{g.title}</span><span className="text-mute">{g.note}</span></span>
                </>
              );
              return (
                <li key={g.src} className="group">
                  {g.href ? <TransitionLink href={g.href} draggable={false} onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal.current(e.currentTarget.parentElement!)} className="block">{picture}</TransitionLink> : picture}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mt-10 flex items-center gap-6">
          <div className="h-px flex-1 bg-line" aria-hidden="true"><div ref={bar} className="h-px origin-left bg-cyan" /></div>
          <p className="label tabular-nums"><span ref={counter}>1</span> / {gallery.length}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => move.current(-1)} aria-label="Previous picture" className="grid size-12 place-items-center border border-ink/30 transition-colors hover:border-cyan hover:bg-cyan hover:text-void"><ArrowLeft size={18} aria-hidden="true" /></button>
            <button type="button" onClick={() => move.current(1)} aria-label="Next picture" className="grid size-12 place-items-center border border-ink/30 transition-colors hover:border-cyan hover:bg-cyan hover:text-void"><ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
