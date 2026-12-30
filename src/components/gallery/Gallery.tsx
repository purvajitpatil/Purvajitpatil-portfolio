"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Act } from "@/components/effects/Act";
import { TransitionLink } from "@/components/effects/PageTransition";
import { StatusTag } from "@/components/projects/StatusTag";
import { getProject } from "@/data/projects";
import { gsap, motion, SplitText } from "@/lib/gsap";

/* Opens on the second screen, so there is something to pull from both sides. */
const START = 1;

/* Two screens of each main project that are not shown on the way here. */
const WALL: [string, string][] = [
  ["weathergpt", "map"], ["weathergpt", "assistant"], ["tervi", "backtest"], ["tervi", "portfolio"],
  ["ue-trust", "scenarios"], ["ue-trust", "inspector"], ["smart-resort-360", "staff-requests"], ["smart-resort-360", "staff-escalations"],
];
const screens = WALL.map(([slug, file]) => { const project = getProject(slug)!; return { project, shot: project.shots.find((s) => s.src.includes(`/${file}.`))! }; });

/**
 * Drag with a mouse or finger, throw it, press a picture, use the buttons or the arrow keys.
 * The picture that comes to rest in the middle is the selected screen. Pressing that one opens its project.
 */
export function Gallery() {
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const select = useRef<(index: number) => void>(() => {});
  const goal = useRef(START);
  const [active, setActive] = useState(START);
  const { project: current, shot } = screens[active]!;

  /* A layout effect ends before the pictures leave the page. The drag plugin touches them once more when it stops, and a browser never forgets a picture that is touched after that. */
  useLayoutEffect(() => {
    const box = frame.current, list = track.current;
    if (!box || !list) return;
    let alive = true;
    let cleanup = () => {};
    const calm = !matchMedia(motion).matches;
    const items = [...list.children] as HTMLElement[];
    const last = items.length - 1;
    let index = START;
    const step = () => items[1]!.offsetLeft - items[0]!.offsetLeft;
    const x = () => Number(gsap.getProperty(list, "x"));
    const clamp = gsap.utils.clamp(0, last);
    /* The pictures stand on a curved wall around the viewer. Angle and light depend on the distance to the middle, so the selection follows the hand. None lies behind the plane of the list, which would catch the pointer. */
    const sync = () => {
      const width = step();
      if (!width) return;
      const position = -x() / width;
      items.forEach((item, i) => {
        const side = gsap.utils.clamp(-2, 2, i - position);
        const away = Math.min(1, Math.abs(side));
        gsap.set(item, { rotateY: side * -30, z: Math.abs(side) * 150 + 1, scale: 1 - away * 0.12, opacity: 1 - away * 0.5 });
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
      /* The plugin would keep the list, and with it the whole page, after the visitor has left. It lets go when it forgets the axes in the reverse order and then the list itself. */
      cleanup = () => { ro.disconnect(); InertiaPlugin.untrack(list, "y,x"); drag?.kill(); InertiaPlugin.getByTarget(list)?.kill(); };
    });
    /* The hint of depth is for Safari. Without it the list counts as flat and the pictures on it lose their perspective. */
    gsap.set(list, { x: -START * step(), z: 0.01 });
    sync();
    return () => { alive = false; cleanup(); gsap.killTweensOf(list); };
  }, []);

  const go = useCallback((dir: number) => select.current(goal.current + dir), []);

  return (
    <Act
      id="gallery" labelledBy="gallery-title" score="gallery" cut="shutter" hold={0.9} rest={0.35}
      play={(tl, stage, at) => {
        const split = SplitText.create("#gallery-title", { type: "lines,chars", charsClass: "glyph", mask: "lines", linesClass: "line" });
        /* The wall lies flat below the viewer and swings up into place. */
        tl.from("[data-wall]", { rotateX: 62, yPercent: 70, scale: 0.55, transformPerspective: 1700, transformOrigin: "50% 100%", duration: 0.85, ease: "power2.out" }, 0.2)
          .from(split.chars, { yPercent: 115, stagger: 0.015, duration: 0.3, ease: "power3.out" }, 0.55)
          .from("[data-line]", { y: 50, opacity: 0, stagger: 0.06, duration: 0.25, ease: "power2.out" }, 0.75)
          .to(stage.querySelector("[data-wall]"), { scale: 1.12, duration: at.out, ease: "power1.in" }, at.in + at.hold);
        return () => split.revert();
      }}
    >
      <div data-text className="relative flex min-h-svh flex-col justify-center pt-20 pb-8">
      <div className="shell flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="gallery-title" className="font-head text-[clamp(2.2rem,min(5vw,8.5svh),5.5rem)] leading-[0.92] font-medium tracking-[-0.05em]">Drag. Stop. Select.</h2>
        <p data-line className="text-ink/85">Eight screens from the four main projects.</p>
      </div>
      <div data-wall>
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
        className="mt-[4svh] perspective-[1500px] [--tile:min(74vw,62rem,72svh)] lg:[--tile:min(50vw,64rem,72svh)]"
      >
        <ul ref={track} className="flex w-max touch-pan-y transform-3d px-[calc((100vw-var(--tile))/2)] select-none">
          {screens.map(({ project: p, shot: s }, i) => (
            <li key={s.src} className="w-(--tile)">
              <TransitionLink
                href={`/projects/${p.slug}`} tabIndex={-1} draggable={false} aria-label={`${p.title}: ${s.caption}`} aria-current={i === active || undefined} data-cursor={i === active ? "open" : "drag"} className="frame block"
                onClick={(e) => { if (i !== active) { e.preventDefault(); select.current(i); } }}
              >
                <Image src={s.src} alt="" width={s.width} height={s.height} draggable={false} sizes="(min-width: 1024px) 58vw, 80vw" className="pointer-events-none aspect-16/10 w-full object-cover object-top" />
              </TransitionLink>
            </li>
          ))}
        </ul>
      </div>
      </div>
      <div className="shell mt-[4svh]">
        <div data-line className="mx-auto grid max-w-5xl items-center gap-x-10 gap-y-6 md:grid-cols-[1fr_auto]">
          <div aria-live="polite" className="min-h-24">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <h3 className="font-head text-3xl font-medium tracking-[-0.04em] lg:text-5xl">{current.title}</h3>
              <StatusTag status={current.status} />
            </div>
            <p className="mt-2 text-ink/85">{shot.caption}</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(-1)} aria-disabled={active === 0} aria-label="Previous screen" className="grid size-13 place-items-center rounded-full border border-ink/30 transition-colors hover:bg-ink hover:text-void aria-disabled:pointer-events-none aria-disabled:opacity-35"><ArrowLeft size={18} aria-hidden="true" /></button>
            <button type="button" onClick={() => go(1)} aria-disabled={active === screens.length - 1} aria-label="Next screen" className="grid size-13 place-items-center rounded-full border border-ink/30 transition-colors hover:bg-ink hover:text-void aria-disabled:pointer-events-none aria-disabled:opacity-35"><ArrowRight size={18} aria-hidden="true" /></button>
            <TransitionLink href={`/projects/${current.slug}`} className="btn btn-solid ml-2">Open<span className="sr-only"> {current.title}</span><ArrowRight size={16} className="right" aria-hidden="true" /></TransitionLink>
          </div>
        </div>
        <div data-line className="mx-auto mt-5 flex max-w-5xl items-center gap-5 lg:mt-6">
          <p className="font-head text-lg tabular-nums">{active + 1} / {screens.length}</p>
          <div className="flex flex-1 gap-1.5" aria-hidden="true">{screens.map((s, i) => <span key={s.shot.src} className={`h-0.5 flex-1 rounded-full transition-colors duration-500 ${i <= active ? "bg-amber" : "bg-ink/20"}`} />)}</div>
        </div>
      </div>
      </div>
    </Act>
  );
}
