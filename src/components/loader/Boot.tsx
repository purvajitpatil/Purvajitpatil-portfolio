"use client";
import { useEffect, useRef, useState } from "react";
import { SoundToggle } from "@/components/navigation/SoundToggle";
import { bootIsDone, finishBoot } from "@/lib/boot";
import { gsap } from "@/lib/gsap";

const LINES = ["Initializing portfolio system", "Loading visual assets...", "Establishing connection...", "Rendering environment..."];
/** Long enough to read, and a hard stop so that a slow network never traps anybody. */
const MIN = 1500;
const MAX = 3500;

/** The counter follows real work: page, fonts and the first image. */
export function Boot() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const leave = useRef<() => void>(() => {});
  const [line, setLine] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (bootIsDone()) return;
    let done = 0, shown = 0, closing = false;
    const step = () => { done += 1; };
    document.fonts.ready.then(step);
    const poster = document.querySelector<HTMLImageElement>("[data-hero-poster]");
    if (!poster || poster.complete) step(); else poster.addEventListener("load", step, { once: true });
    if (document.readyState === "complete") step(); else window.addEventListener("load", step, { once: true });

    const start = performance.now();
    leave.current = () => {
      if (closing) return;
      closing = true;
      gsap.ticker.remove(tick);
      gsap.timeline({ onComplete: () => setGone(true) })
        .to("[data-boot-content]", { opacity: 0, duration: 0.25 })
        .set("[data-boot-half]", { visibility: "visible" })
        .set(root.current, { background: "transparent" })
        .add(finishBootSoon)
        .to("[data-boot-half='top']", { yPercent: -101, duration: 0.8, ease: "power4.inOut" }, "<")
        .to("[data-boot-half='bottom']", { yPercent: 101, duration: 0.8, ease: "power4.inOut" }, "<");
    };
    const finishBootSoon = () => { gsap.delayedCall(0.25, () => { root.current?.style.setProperty("display", "block"); finishBoot(); }); };
    const tick = () => {
      const time = performance.now() - start;
      const goal = time > MAX ? 1 : Math.min(done / 3, time / MIN);
      shown += (goal - shown) * 0.14;
      if (goal === 1 && shown > 0.985) shown = 1;
      if (count.current) count.current.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`;
      setLine(Math.min(LINES.length, Math.floor(shown * (LINES.length + 0.99))));
      if (shown === 1) leave.current();
    };
    gsap.ticker.add(tick);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") leave.current(); };
    window.addEventListener("keydown", key);
    return () => { gsap.ticker.remove(tick); window.removeEventListener("keydown", key); };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="boot" role="region" aria-label="Loading">
      <div data-boot-half="top" className="invisible absolute inset-x-0 top-0 h-1/2 border-b border-cyan bg-void" />
      <div data-boot-half="bottom" className="invisible absolute inset-x-0 bottom-0 h-1/2 bg-void" />
      <div data-boot-content className="absolute inset-0 overflow-hidden">
        <div className="scanlines absolute inset-0" />
        <div className="sweep" style={{ animationDuration: "2.4s" }} />
        <div className="boot-flicker shell relative flex h-full flex-col justify-between py-8">
          <ul className="label space-y-2 text-mute" aria-hidden="true">
            {LINES.map((text, i) => (
              <li key={text} className={i <= line ? "" : "invisible"}>
                <span className={i < line ? "text-cyan" : "text-amber"}>{i < line ? "OK" : ">>"}</span>&ensp;{text}
              </li>
            ))}
          </ul>
          <div>
            <p className="font-display text-[clamp(1.6rem,5.4vw,5rem)] leading-none uppercase">Purvajit Patil</p>
            <div className="mt-6 h-px bg-line"><div ref={bar} className="h-full origin-left scale-x-0 bg-amber" /></div>
            <div className="mt-4 flex items-end justify-between gap-6">
              <p className="label text-mute">{line >= LINES.length ? "System ready" : "Please stand by"} — <span ref={count} className="text-ink">000</span>%</p>
              <div className="flex items-center gap-6">
                <SoundToggle />
                <button type="button" className="label wire text-ink" onClick={() => leave.current()}>Skip intro</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
