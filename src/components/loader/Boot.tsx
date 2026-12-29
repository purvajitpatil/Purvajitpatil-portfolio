"use client";
import { useEffect, useRef, useState } from "react";
import { bootIsDone, finishBoot } from "@/lib/boot";
import { gsap } from "@/lib/gsap";

/* One line per real milestone: the page's fonts, its first picture, and everything else. */
const STEPS = ["Initializing environment", "Loading visual system", "Establishing connection", "System ready."];
/** Long enough to read, and a hard stop so that a slow network never traps anybody. */
const MIN = 1200;
const MAX = 3000;

export function Boot() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const leave = useRef<() => void>(() => {});
  const [step, setStep] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (bootIsDone()) return;
    /* Nothing behind the screen can take the keyboard focus until it opens. */
    const behind = document.querySelectorAll<HTMLElement>("header, main, footer");
    const setInert = (on: boolean) => behind.forEach((el) => { el.inert = on; });
    setInert(true);
    let done = 0, shown = 0, closing = false;
    const next = () => { done += 1; };
    document.fonts.ready.then(next);
    const poster = document.querySelector<HTMLImageElement>("[data-hero-poster]");
    if (!poster || poster.complete) next(); else { poster.addEventListener("load", next, { once: true }); poster.addEventListener("error", next, { once: true }); }
    if (document.readyState === "complete") next(); else window.addEventListener("load", next, { once: true });

    gsap.from("[data-boot-name]", { yPercent: 110, duration: 1.1, ease: "power4.out", delay: 0.1 });
    const start = performance.now();
    leave.current = () => {
      if (closing) return;
      closing = true;
      setInert(false);
      gsap.ticker.remove(tick);
      /* The scan line turns into a slit of light, and the dark opens on both sides of it. */
      gsap.timeline({ onComplete: () => setGone(true) })
        .to("[data-boot-content]", { opacity: 0, duration: 0.3 })
        .to(beam.current, { scaleY: 1, duration: 0.45, ease: "expo.in" }, 0.05)
        .set("[data-boot-half]", { visibility: "visible" })
        .set(root.current, { background: "transparent" })
        .set(beam.current, { autoAlpha: 0 })
        .add(() => { root.current?.style.setProperty("display", "block"); finishBoot(); })
        .to("[data-boot-half='left']", { xPercent: -101, duration: 1, ease: "expo.inOut" }, "<")
        .to("[data-boot-half='right']", { xPercent: 101, duration: 1, ease: "expo.inOut" }, "<");
    };
    const tick = () => {
      const time = performance.now() - start;
      const goal = time > MAX ? 1 : Math.min(done / 3, time / MIN);
      shown += (goal - shown) * 0.14;
      if (goal === 1 && shown > 0.985) shown = 1;
      if (count.current) count.current.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      root.current?.style.setProperty("--p", String(shown));
      setStep(Math.min(3, Math.floor(shown * 3.02)));
      if (shown === 1 && !closing) gsap.delayedCall(0.25, () => leave.current());
    };
    gsap.ticker.add(tick);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") leave.current(); };
    window.addEventListener("keydown", key);
    return () => { setInert(false); gsap.ticker.remove(tick); window.removeEventListener("keydown", key); };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="boot" role="region" aria-label="Loading">
      <div data-boot-half="left" className="invisible absolute inset-y-0 left-0 w-1/2 border-r border-amber bg-black" />
      <div data-boot-half="right" className="invisible absolute inset-y-0 right-0 w-1/2 border-l border-amber bg-black" />
      <div ref={beam} aria-hidden="true" className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 scale-y-0 bg-amber shadow-[0_0_70px_14px_rgb(236_163_91/0.6)]" />
      <div data-boot-content className="absolute inset-0">
        <div aria-hidden="true" className="absolute inset-x-0 h-px bg-linear-to-r from-transparent via-amber to-transparent" style={{ top: "calc(var(--p, 0) * 100%)" }} />
        <div className="shell relative flex h-full flex-col justify-between py-7">
          <div className="label flex justify-between text-mute"><span>Portfolio</span><span>2026</span></div>
          <div className="overflow-hidden pb-2"><p data-boot-name className="font-head text-[clamp(2.4rem,8.6vw,10rem)] leading-none font-medium tracking-[-0.055em] whitespace-nowrap uppercase">Purvajit Patil</p></div>
          <div className="flex items-end justify-between gap-6">
            <p className="label text-mute"><span ref={count} className="text-ink">000</span><span className="mx-3" aria-hidden="true">/</span>{STEPS[step]}</p>
            <button type="button" className="label wire text-ink" onClick={() => leave.current()}>Skip intro</button>
          </div>
        </div>
      </div>
    </div>
  );
}
