"use client";
import { ArrowUp } from "lucide-react";
import { useRef } from "react";
import { FilmToggle } from "@/components/effects/FilmToggle";
import { TransitionLink } from "@/components/effects/PageTransition";
import { Scene } from "@/components/effects/Scene";
import { profile, socials } from "@/data/profile";
import { useMotion } from "@/hooks/useMotion";
import { gsap, motion } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";

const links = [["About", "/#about"], ["Projects", "/#projects"], ["Resume", "/#resume"], ["Contact", "/#contact"]] as const;

/** The last scene is uncovered from behind the page, and the name returns at the size it had at the start. */
export function Footer() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, (mm, el) => {
    mm.add(motion, () => {
      gsap.timeline({ scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } })
        .from("[data-foot-scene]", { yPercent: -32, ease: "none" }, 0)
        .from("[data-foot-name]", { yPercent: 70, ease: "none" }, 0);
    });
  });
  return (
    <footer ref={root} className="relative flex min-h-svh flex-col overflow-clip">
      <div data-foot-scene aria-hidden="true" className="absolute inset-0"><Scene name="footer" /></div>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#08090b,transparent_30%,rgb(8_9_11/0.35)_58%,rgb(8_9_11/0.94)_88%)]" />
      <div className="shell relative mt-auto pt-[40svh] pb-7">
        <p className="font-head text-[clamp(1.1rem,2.2vw,2.1rem)] font-medium tracking-[-0.02em] uppercase">{profile.tagline}</p>
        <p className="masthead mt-6"><span><span data-foot-name className="block">Purvajit</span></span><span><span data-foot-name className="block">Patil<span className="text-amber">.</span></span></span></p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 border-t border-ink/25 pt-5">
          <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-7 gap-y-2">{links.map(([label, href]) => <li key={href}><TransitionLink href={href} className="wire font-head text-sm font-medium uppercase">{label}</TransitionLink></li>)}</ul></nav>
          <ul className="flex gap-x-7">{socials.slice(0, 2).map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="wire text-sm">{s.label}</a></li>)}</ul>
          <p className="text-sm text-ink/85">© 2026 {profile.shortName}</p>
          <FilmToggle />
          <button type="button" onClick={() => { scrollToTarget(0); document.getElementById("main")?.focus({ preventScroll: true }); }} className="btn btn-line min-h-11 px-5">Return to top<ArrowUp size={16} aria-hidden="true" /></button>
        </div>
      </div>
    </footer>
  );
}
