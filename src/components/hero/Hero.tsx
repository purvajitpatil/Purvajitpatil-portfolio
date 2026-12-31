"use client";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Act } from "@/components/effects/Act";
import { FilmToggle } from "@/components/effects/FilmToggle";
import { TransitionLink } from "@/components/effects/PageTransition";
import { Camera, Front, Scene } from "@/components/effects/Scene";
import { WatchButton } from "@/components/effects/Watch";
import { PHONE, scene } from "@/data/media";
import { profile, socials } from "@/data/profile";
import { chooseMotion, onBoot } from "@/lib/boot";
import { origin, pullBack, slide } from "@/lib/camera";
import { DISSOLVE } from "@/lib/cut";
import { gsap, motion, motionPointer, SplitText } from "@/lib/gsap";

const calm = () => document.documentElement.dataset.motion === "reduce";

/** First shot: somebody in an empty land, and the name standing behind them like a building. Scrolling walks towards them. */
export function Hero() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useSyncExternalStore(() => () => {}, calm, () => false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    let off = () => {};
    let alive = true;

    /* On every screen the figure stands in the gap between the two words. */
    const stand = () => {
      const [a, b] = [...el.querySelectorAll<HTMLElement>("[data-hero-word]")];
      const row = a && b && a.offsetTop === b.offsetTop && !matchMedia(PHONE).matches;
      const gap = row ? (a.offsetParent as HTMLElement).offsetLeft + (a.offsetLeft + a.offsetWidth + b.offsetLeft) / 2 : undefined;
      const { inside, whole } = slide("hero", { width: el.offsetWidth, height: el.offsetHeight }, gap);
      el.style.setProperty("--pan", `${inside}px`);
      el.style.setProperty("--nudge", `${whole}px`);
    };

    document.fonts.ready.then(() => {
      if (!alive) return;
      stand();
      window.addEventListener("resize", stand);
      mm.add(motion, () => {
        const split = SplitText.create("[data-hero-name]", { type: "chars", aria: "none" });
        const intro = gsap.timeline({ paused: true })
          .from("[data-hero-lens]", { scale: 1.4, duration: 3.6, ease: "power3.out", transformOrigin: origin("hero", el) }, 0)
          .from(split.chars, { yPercent: 112, duration: 1.4, ease: "power4.out", stagger: 0.04 }, 0.3)
          .fromTo("[data-hero-in]", { y: 34, clipPath: "inset(0% -5% 110% -5%)" }, { y: 0, clipPath: "inset(0% -5% -10% -5%)", stagger: 0.07, duration: 0.8, clearProps: "clipPath,transform" }, 0.6);
        off = onBoot(() => intro.play());
        return () => { off(); split.revert(); };
      });
      mm.add(motionPointer, () => {
        const type = gsap.quickTo("[data-hero-type]", "x", { duration: 1.4 });
        const move = (e: PointerEvent) => type((e.clientX / innerWidth - 0.5) * 26);
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      });
    });
    return () => { alive = false; off(); window.removeEventListener("resize", stand); mm.revert(); };
  }, []);

  return (
    <Act
      id="top" labelledBy="hero-name" score="hero" hold={0.9} rest={0}
      play={(tl, stage, at) => {
        /* Both words have left the screen when the next shot fades in. */
        const [a, b] = [...stage.querySelectorAll<HTMLElement>("[data-hero-word]")] as [HTMLElement, HTMLElement];
        const edge = (a.offsetParent as HTMLElement).offsetLeft;
        const near = { transformOrigin: () => origin("hero", stage) };
        if (scene("hero").twin) {
          /* The next shot shows the same figure and pulls back. While both can be seen, this camera goes back by as much. */
          const { from, start, length, zoom } = pullBack("gate");
          const part = DISSOLVE - start, left = from - (from - 1) * 4 * (part / length) ** 3;
          tl.to("[data-cam]", { ...near, scale: zoom, duration: at.hold }, 0).to("[data-cam]", { scale: (zoom * left) / from, duration: part, ease: "power2.in" }, at.hold + start);
        } else tl.to("[data-cam]", { ...near, scale: 1.35, duration: at.end }, 0);
        tl.to(a, { x: -(edge + a.offsetLeft + a.offsetWidth), duration: 0.9, ease: "power1.in" }, 0.05)
          .to(b, { x: stage.offsetWidth - edge - b.offsetLeft, duration: 0.9, ease: "power1.in" }, 0.05)
          .to("[data-hero-ui]", { opacity: 0, y: -40, duration: 0.3 }, 0.05)
          .set("[data-hero-ui]", { visibility: "hidden" }, 0.36);
      }}
    >
      <div ref={root} className="absolute inset-0">
        <Camera><div data-hero-lens className="absolute inset-0 translate-x-(--nudge)"><Scene name="hero" eager /></div></Camera>
        {/* The veils fall off in a curve. The eye sees an edge where a straight one ends. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/3 bg-[linear-gradient(rgb(8_9_11/0.62),rgb(8_9_11/0.35)_25%,rgb(8_9_11/0.15)_50%,rgb(8_9_11/0.04)_75%,transparent)]" />
        <div data-hero-type className="shell absolute inset-x-0 bottom-[calc(max(25svh,14.5rem)+var(--bar))] phone:top-[19vw] phone:bottom-auto lg:bottom-[calc(max(25svh,11.5rem)+var(--bar))]">
          <h1 id="hero-name" aria-label="Purvajit Patil" className="masthead">
            <span data-hero-word="a" aria-hidden="true"><span data-hero-name className="block">Purvajit</span></span>{" "}
            <span data-hero-word="b" aria-hidden="true"><span data-hero-name className="block">Patil</span></span>
          </h1>
        </div>
        <Camera><div data-hero-lens className="absolute inset-0 translate-x-(--nudge)"><Front name="hero" eager /></div></Camera>
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgb(20_2_0/0.8),rgb(20_2_0/0.45)_11%,rgb(20_2_0/0.2)_22%,rgb(20_2_0/0.05)_33%,transparent_44%)]" />
        <div data-hero-ui className="shell absolute inset-x-0 bottom-(--bar) pb-7">
          <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p data-hero-in className="label">{profile.roles.join(" / ")}</p>
              <p data-hero-in className="mt-2 font-head text-[clamp(1.35rem,1.9vw,2rem)] leading-tight font-medium tracking-[-0.025em]">{profile.status}</p>
            </div>
            <div data-hero-in className="flex flex-wrap items-center gap-3 max-sm:gap-2">
              <TransitionLink href="/#projects" className="btn btn-solid max-sm:flex-1 max-sm:gap-1.5 max-sm:px-2 max-sm:text-xs"><span><span className="max-sm:hidden">Explore </span>projects</span><ArrowDown size={16} className="down" aria-hidden="true" /></TransitionLink>
              <a href={profile.resume} download="Purvajit-Patil-Resume.pdf" className="btn btn-line max-sm:flex-1 max-sm:gap-1.5 max-sm:px-2 max-sm:text-xs"><span><span className="max-sm:hidden">Download </span>resume</span><Download size={16} className="down" aria-hidden="true" /></a>
              <a href={socials[0].href} target="_blank" rel="noreferrer" className="btn btn-line max-sm:flex-1 max-sm:gap-1.5 max-sm:px-2 max-sm:text-xs">GitHub<ArrowUpRight size={16} aria-hidden="true" /></a>
              <FilmToggle className="max-lg:hidden" />
            </div>
          </div>
          <div data-hero-in className="mt-5 flex items-center justify-between gap-6 text-sm">
            <p className="flex flex-wrap gap-x-5"><span className="max-sm:hidden">{profile.location}</span><TransitionLink href="/short" className="wire"><span className="max-sm:hidden">In a hurry? </span><span className="inline-block first-letter:uppercase sm:lowercase">Short version</span></TransitionLink></p>
            {reduced
              ? <button type="button" onClick={() => chooseMotion(true)} className="wire">Your device asks for less motion. Play the film version</button>
              : <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="max-sm:hidden film:hidden">Scroll to play</span><span aria-hidden="true" className="max-sm:hidden not-film:hidden">Scroll, or</span>
                  <WatchButton />
                  <span aria-hidden="true" className="ml-2 block h-8 w-px overflow-hidden bg-ink/35"><span className="drip block h-full bg-ink" /></span>
                </div>}
          </div>
        </div>
      </div>
    </Act>
  );
}
