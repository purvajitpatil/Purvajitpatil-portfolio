"use client";
import { useRef, useState } from "react";
import { useMotion } from "@/hooks/useMotion";
import { skillCategories, type SkillNode } from "@/data/skills";
import { gsap, motionDesktop } from "@/lib/gsap";

/** Wires grow from their category towards the skill. */
const hub = (name: string) => ((_: number, line: Element) => line.getAttribute(name)) as unknown as number;

export function Constellation() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [node, setNode] = useState<SkillNode | null>(null);
  const category = skillCategories[active]!;
  const choose = (i: number) => { setActive(i); setNode(null); };

  useMotion(root, (mm, el) => {
    mm.add(motionDesktop, () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 72%", once: true } });
      tl.from("[data-hub]", { scale: 0, opacity: 0, stagger: 0.08, ease: "back.out(1.7)", duration: 0.7 })
        .from("[data-wire]", { attr: { x2: hub("x1"), y2: hub("y1") }, stagger: 0.02, duration: 0.8, ease: "power2.inOut" }, 0.25)
        .from("[data-star]", { scale: 0, opacity: 0, stagger: 0.025, duration: 0.5 }, 0.5);
      el.querySelectorAll("[data-drift]").forEach((n, i) => {
        gsap.to(n, { x: gsap.utils.random(-7, 7), y: gsap.utils.random(-7, 7), duration: 3 + (i % 5) * 0.6, repeat: -1, yoyo: true, ease: "sine.inOut", scrollTrigger: { trigger: el, toggleActions: "play pause resume pause" } });
      });
    });
  });

  return (
    <div ref={root} className="mt-14 grid gap-10 lg:mt-10 lg:grid-cols-12">
      {/* Desktop: the map */}
      <div className="relative aspect-[15/8] max-lg:hidden lg:col-span-9">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          {skillCategories.map((c, i) => {
            const next = skillCategories[[1, 2, 5, 0, 3, 4][i]!]!;
            return <line key={c.id} x1={c.x} y1={c.y} x2={next.x} y2={next.y} vectorEffect="non-scaling-stroke" className="stroke-line" strokeDasharray="3 6" />;
          })}
          {skillCategories.flatMap((c, i) => c.skills.map((s) => (
            <line key={`${c.id}${s.name}`} data-wire x1={c.x} y1={c.y} x2={s.x} y2={s.y} vectorEffect="non-scaling-stroke"
              className={`transition-[stroke] duration-500 ${i === active ? (s.name === node?.name ? "stroke-amber" : "stroke-cyan/70") : "stroke-line"}`} />
          )))}
        </svg>
        {skillCategories.map((c, i) => (
          <div key={c.id}>
            <div className="absolute z-2 -translate-1/2" style={{ left: `${c.x}%`, top: `${c.y}%` }}>
              <button type="button" data-hub aria-pressed={i === active} onClick={() => choose(i)} onPointerEnter={() => choose(i)}
                className={`border px-4 py-2 font-head text-lg font-semibold whitespace-nowrap transition-colors duration-500 ${i === active ? "border-cyan bg-cyan text-void" : "border-line bg-surface text-ink"}`}>{c.name}</button>
            </div>
            {c.skills.map((s) => (
              <div key={s.name} className="absolute -translate-1/2" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
                <div data-drift>
                  <button type="button" data-star aria-pressed={node?.name === s.name} onClick={() => { setActive(i); setNode(s); }} onPointerEnter={() => { setActive(i); setNode(s); }} onFocus={() => { setActive(i); setNode(s); }}
                    className={`flex items-center gap-2 bg-void/80 px-2 py-1.5 text-sm whitespace-nowrap transition-colors duration-300 ${node?.name === s.name ? "text-amber" : i === active ? "text-ink" : "text-mute"}`}>
                    <span aria-hidden="true" className={`size-1.5 rounded-full bg-current transition-shadow ${node?.name === s.name ? "shadow-[0_0_14px_3px_currentColor]" : ""}`} />{s.name}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Phone and tablet: the same data as a switcher */}
      <div className="lg:hidden">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Skill categories">
          {skillCategories.map((c, i) => (
            <button key={c.id} type="button" aria-pressed={i === active} onClick={() => choose(i)} className={`min-h-11 border px-4 font-head font-medium ${i === active ? "border-cyan bg-cyan text-void" : "border-line bg-surface"}`}>{c.name}</button>
          ))}
        </div>
        <p className="mt-6 text-mute">{category.summary}</p>
        <dl className="mt-6 border-t border-line">
          {category.skills.map((s) => (
            <div key={s.name} className="border-b border-line py-4 sm:grid sm:grid-cols-[12rem_1fr] sm:gap-6"><dt className="font-head text-lg font-semibold">{s.name}</dt><dd className="mt-1 text-mute sm:mt-0">{s.note}</dd></div>
          ))}
        </dl>
      </div>

      <div aria-live="polite" className="max-lg:hidden lg:col-span-3 lg:self-center lg:border-l lg:border-line lg:pl-8">
        <p className="label text-cyan">{category.name}</p>
        <p className="mt-3 font-head text-3xl leading-tight font-semibold tracking-tight">{node ? node.name : "Choose a point"}</p>
        <p className="mt-4 min-h-28 leading-relaxed text-mute">{node ? node.note : category.summary}</p>
      </div>
    </div>
  );
}
