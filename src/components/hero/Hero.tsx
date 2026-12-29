"use client";
import { ArrowDown, Download } from "lucide-react";
import { getImageProps } from "next/image";
import { useEffect, useRef } from "react";
import { FilmToggle } from "@/components/effects/FilmToggle";
import { TransitionLink } from "@/components/effects/PageTransition";
import { mediaSet, scene } from "@/data/media";
import { profile } from "@/data/profile";
import { useFilm } from "@/hooks/useFilm";
import { onBoot } from "@/lib/boot";
import { gsap, motion, motionPointer, SplitText } from "@/lib/gsap";

const s = scene("hero");
const PHONE = "(max-width: 640px) and (orientation: portrait)";
const common = { alt: "", fetchPriority: "high" as const, loading: "eager" as const, sizes: "100vw", quality: 70 };
const { props: { srcSet: wide, ...poster } } = getImageProps({ ...common, src: s.poster, width: 1920, height: 1080 });
const { props: { srcSet: tall } } = getImageProps({ ...common, src: s.poster.replace(".webp", "-m.webp"), width: 720, height: 1080 });

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playing = useFilm(video, () => (matchMedia(PHONE).matches ? s.film.replace(".mp4", "-m.mp4") : s.film));

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    let off = () => {};
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      mm.add(motion, () => {
        const split = SplitText.create("[data-hero-name]", { type: "chars", aria: "none" });
        const intro = gsap.timeline({ paused: true })
          .from("[data-hero-media]", { scale: 1.22, duration: 2.8, ease: "power3.out" }, 0)
          .from("[data-hero-dusk]", { opacity: 0, duration: 2.4, ease: "power2.inOut" }, 0)
          .from(split.chars, { yPercent: 112, duration: 1.3, ease: "power4.out", stagger: 0.03 }, 0.35)
          .from("[data-hero-in]", { y: 30, opacity: 0, stagger: 0.09, duration: 1 }, 0.9);
        off = onBoot(() => intro.play());

        gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
          .to("[data-hero-media]", { yPercent: 28, ease: "none" }, 0)
          .to("[data-hero-shade]", { opacity: 0.85, ease: "none" }, 0)
          .to("[data-hero-copy]", { yPercent: -14, ease: "none" }, 0)
          .to("[data-hero-fade]", { opacity: 0, ease: "none", duration: 0.3 }, 0);
        return () => { off(); split.revert(); };
      });
      mm.add(motionPointer, () => {
        const mx = gsap.quickTo("[data-hero-depth]", "x", { duration: 1.6 });
        const my = gsap.quickTo("[data-hero-depth]", "y", { duration: 1.6 });
        const move = (e: PointerEvent) => { mx((e.clientX / innerWidth - 0.5) * -30); my((e.clientY / innerHeight - 0.5) * -18); };
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      });
    });
    return () => { alive = false; off(); mm.revert(); };
  }, []);

  return (
    <section ref={root} id="top" aria-labelledby="hero-name" className="relative flex min-h-svh flex-col overflow-clip pb-(--radius-sheet)">
      <div data-hero-media className="absolute inset-0 max-sm:portrait:bottom-[22%]" aria-hidden="true">
        <div data-hero-depth className="absolute -inset-5 max-sm:portrait:[mask-image:linear-gradient(black_70%,transparent)]">
          <picture>
            <source media={PHONE} srcSet={tall} sizes="100vw" />
            <source srcSet={wide} sizes="100vw" />
            {/* The poster comes from next/image's getImageProps, which is how art direction works with it. */}
            <img {...poster} alt="" data-hero-poster style={{ objectPosition: s.focus }} className="absolute inset-0 h-full w-full object-cover" />
          </picture>
          <video ref={video} muted loop playsInline preload="none" tabIndex={-1} style={{ objectPosition: s.focus }} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"}`} />
        </div>
      </div>
      <div data-hero-dusk aria-hidden="true" className={`absolute inset-0 ${mediaSet === "preview" ? "bg-[linear-gradient(to_top,rgb(8_9_11/0.94)_4%,rgb(8_9_11/0.72)_34%,rgb(8_9_11/0.18)_64%,transparent_78%),linear-gradient(to_bottom,rgb(8_9_11/0.6),transparent_24%)]" : "bg-[linear-gradient(to_top,rgb(8_9_11/0.92)_4%,rgb(8_9_11/0.45)_36%,transparent_66%),linear-gradient(to_bottom,rgb(8_9_11/0.6),transparent_20%)]"}`} />
      <div aria-hidden="true" className="absolute inset-0 hidden bg-void/45 [@media(max-height:560px)]:block" />
      <div data-hero-shade aria-hidden="true" className="absolute inset-0 bg-void opacity-0" />

      <div data-hero-copy className="shell relative mt-auto pt-28 pb-6">
        <div data-hero-fade className="grid gap-x-10 gap-y-7 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-xl">
            <p data-hero-in className="label text-ink">{profile.roles.join(" / ")}</p>
            <p data-hero-in className="mt-3 font-head text-[clamp(1.6rem,2.7vw,2.75rem)] leading-[1.08] font-medium tracking-[-0.03em] text-balance">{profile.headline}</p>
          </div>
          <div data-hero-in className="flex flex-wrap gap-3 max-xs:gap-2">
            <TransitionLink href="/#projects" className="btn btn-solid max-xs:flex-1 max-xs:gap-1.5 max-xs:px-2 max-xs:text-xs">Explore projects<ArrowDown size={16} className="down" aria-hidden="true" /></TransitionLink>
            <a href={profile.resume} download="Purvajit-Patil-Resume.pdf" className="btn btn-line max-xs:flex-1 max-xs:gap-1.5 max-xs:px-2 max-xs:text-xs">Download resume<Download size={16} className="down" aria-hidden="true" /></a>
          </div>
        </div>
        <h1 id="hero-name" aria-label="Purvajit Patil" className="masthead mt-8 lg:mt-10">
          <span aria-hidden="true"><span data-hero-name className="block">Purvajit</span></span>
          <span aria-hidden="true"><span data-hero-name className="block">Patil<span className="text-amber">.</span></span></span>
        </h1>
        <div data-hero-in className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-2 text-sm text-ink/85">
          <p>{profile.location}</p>
          <p>{profile.status}</p>
          <p className="max-xl:hidden">Focus: {profile.focus}</p>
          <div className="flex items-center gap-8 max-sm:w-full max-sm:justify-between">
            <FilmToggle />
            <span aria-hidden="true" className="flex items-center gap-3">Scroll<span className="block h-9 w-px overflow-hidden bg-ink/25"><span className="drip block h-full bg-amber" /></span></span>
          </div>
        </div>
      </div>
    </section>
  );
}
