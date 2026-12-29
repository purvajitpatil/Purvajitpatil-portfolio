"use client";
import { ArrowDown, Download, Pause, Play } from "lucide-react";
import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { Rain } from "@/components/effects/Rain";
import { TransitionLink } from "@/components/effects/PageTransition";
import { profile } from "@/data/profile";
import { onBoot } from "@/lib/boot";
import { gsap, motion, motionPointer, SplitText } from "@/lib/gsap";
import { Clock } from "./Clock";

const common = { alt: "", fetchPriority: "high" as const, loading: "eager" as const, sizes: "100vw", quality: 70 };
const { props: { srcSet: wide, ...poster } } = getImageProps({ ...common, src: "/images/hero-poster.webp", width: 1600, height: 900 });
const { props: { srcSet: tall } } = getImageProps({ ...common, src: "/images/hero-poster-m.webp", width: 540, height: 960 });

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);

  /* The film loads after the page is ready. With reduced motion or data saver the still image stays. */
  useEffect(() => {
    const v = video.current;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || saveData || !matchMedia(motion).matches) return;
    const onPlay = () => setPlaying(true);
    v.addEventListener("playing", onPlay);
    let io: IntersectionObserver | undefined;
    const off = onBoot(() => {
      v.src = matchMedia("(max-width: 640px) and (orientation: portrait)").matches
        ? "/videos/hero-m.mp4"
        : v.canPlayType('video/webm; codecs="vp9"') ? "/videos/hero.webm" : "/videos/hero.mp4";
      io = new IntersectionObserver(([e]) => {
        if (e?.isIntersecting && v.dataset.paused !== "true") v.play().catch(() => {});
        else v.pause();
      });
      io.observe(v);
    });
    return () => { off(); io?.disconnect(); v.removeEventListener("playing", onPlay); };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    let off = () => {};
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      mm.add(motion, () => {
        const split = SplitText.create("[data-hero-name]", { type: "chars", mask: "chars", aria: "none" });
        const intro = gsap.timeline({ paused: true })
          .from("[data-hero-media]", { scale: 1.18, duration: 2.4, ease: "power3.out" }, 0)
          .from(split.chars, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.035 }, 0.1)
          .add(() => el.querySelectorAll("[data-hero-name]").forEach((n) => n.classList.add("glitch")), 1.1)
          .from("[data-hero-in]", { y: 28, opacity: 0, stagger: 0.07, duration: 0.8 }, 0.55);
        off = onBoot(() => intro.play());

        gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
          .to("[data-hero-media]", { yPercent: 14, ease: "none" }, 0)
          .to("[data-hero-shade]", { opacity: 1, ease: "none" }, 0)
          .to("[data-hero-copy]", { yPercent: -22, opacity: 0, ease: "none", duration: 0.35 }, 0.05);
        return () => { off(); split.revert(); };
      });
      mm.add(motionPointer, () => {
        const mx = gsap.quickTo("[data-hero-depth]", "x", { duration: 1.4 });
        const my = gsap.quickTo("[data-hero-depth]", "y", { duration: 1.4 });
        const tx = gsap.quickTo("[data-hero-title]", "x", { duration: 1.1 });
        const move = (e: PointerEvent) => {
          const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
          mx(x * -34); my(y * -20); tx(x * 16);
        };
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      });
    });
    return () => { alive = false; off(); mm.revert(); };
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    const next = !paused;
    v.dataset.paused = String(next);
    if (next) v.pause(); else v.play().catch(() => {});
    setPaused(next);
  };

  return (
    <section ref={root} aria-labelledby="hero-name" className="relative flex min-h-svh flex-col overflow-clip">
      <div data-hero-media className="absolute inset-0" aria-hidden="true">
        <div data-hero-depth className="absolute -inset-6">
          <picture>
            <source media="(max-width: 640px) and (orientation: portrait)" srcSet={tall} sizes="100vw" />
            <source srcSet={wide} sizes="100vw" />
            {/* The poster comes from next/image's getImageProps, which is how art direction works with it. */}
            { }
            <img {...poster} alt="" data-hero-poster className="absolute inset-0 h-full w-full object-cover object-[72%_50%]" />
          </picture>
          <video ref={video} muted loop playsInline preload="none" tabIndex={-1} className={`absolute inset-0 h-full w-full object-cover object-[72%_50%] transition-opacity duration-1000 ${playing ? "opacity-100" : "opacity-0"}`} />
        </div>
      </div>
      <Rain paused={paused} className="absolute inset-0 h-full w-full" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,#07090d_2%,rgb(7_9_13/0.72)_32%,transparent_68%),linear-gradient(to_bottom,rgb(7_9_13/0.75),transparent_22%),linear-gradient(to_right,rgb(7_9_13/0.55),transparent_60%)]" />
      <div aria-hidden="true" className="absolute inset-0 bg-void/35 sm:hidden" />
      <div data-hero-shade aria-hidden="true" className="absolute inset-0 bg-void opacity-0" />

      <div data-hero-copy className="shell relative mt-auto pt-28 pb-6 lg:pb-8">
        <div data-hero-title>
          <p data-hero-in className="label mb-5 text-amber">{profile.roles.join(" / ")}</p>
          <h1 id="hero-name" aria-label="Purvajit Patil" className="font-display text-[clamp(2.35rem,10.4vw,10.5rem)] leading-[0.98] uppercase">
            <span aria-hidden="true" data-hero-name className="block">Purvajit</span>
            <span aria-hidden="true" className="flex flex-wrap items-end gap-x-[0.5em]">
              <span data-hero-name className="block">Patil.</span>
            </span>
          </h1>
        </div>
        <div className="mt-7 grid gap-7 lg:mt-9 lg:grid-cols-[1fr_auto] lg:items-end">
          <div data-hero-in className="max-w-xl">
            <p className="lead">{profile.headline}</p>
            <p className="mt-2 text-ink/80">{profile.intro}</p>
          </div>
          <div data-hero-in className="flex flex-wrap gap-3">
            <TransitionLink href="/#projects" className="btn btn-solid max-xs:w-full">Explore my work<ArrowDown size={16} aria-hidden="true" /></TransitionLink>
            <a href={profile.resume} download="Purvajit-Patil-Resume.pdf" className="btn btn-line max-xs:w-full">Download resume<Download size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <div data-hero-in className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-t border-ink/20 pt-4">
          <dl className="flex flex-wrap gap-x-10 gap-y-2">
            {profile.metadata.map((m) => (
              <div key={m.label} className="label flex gap-2"><dt className="text-mute">{m.label}:</dt><dd>{m.value}</dd></div>
            ))}
            <div className="label flex gap-2 max-md:hidden"><dt className="text-mute">Local time:</dt><dd><Clock /></dd></div>
          </dl>
          <div className="flex items-center gap-6">
            {playing && (
              <button type="button" onClick={toggle} className="label flex min-h-11 items-center gap-2 text-mute transition-colors hover:text-cyan">
                {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}{paused ? "Play film" : "Pause film"}
              </button>
            )}
            <span aria-hidden="true" className="label flex items-center gap-3 text-mute max-md:hidden">Scroll<span className="block h-10 w-px overflow-hidden bg-ink/20"><span className="drip block h-full bg-cyan" /></span></span>
          </div>
        </div>
      </div>
    </section>
  );
}
