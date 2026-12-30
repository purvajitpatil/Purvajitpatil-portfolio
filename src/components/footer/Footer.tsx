"use client";
import { ArrowUp } from "lucide-react";
import { Act } from "@/components/effects/Act";
import { FilmToggle } from "@/components/effects/FilmToggle";
import { TransitionLink } from "@/components/effects/PageTransition";
import { Camera, Front, Scene } from "@/components/effects/Scene";
import { credits } from "@/data/media";
import { profile, socials } from "@/data/profile";
import { origin } from "@/lib/camera";
import type { Cut } from "@/lib/cut";
import { scrollToTarget } from "@/lib/scroll";

const links = [["About", "/#about"], ["Projects", "/#projects"], ["Resume", "/#resume"], ["Contact", "/#contact"], ["Short version", "/short"]] as const;

/** Last shot: the same land, much closer. The name rises over the ruin, behind the one who walked there. */
export function Footer({ cut }: { cut?: Cut }) {
  return (
    <Act
      as="footer" label="Footer" score="footer" cut={cut} next="nothing" hold={0.9} rest={1}
      play={(tl, stage, at) => {
        const t = at.in * 0.45;
        tl.fromTo("[data-cam]", { scale: 1.5, transformOrigin: () => origin("footer", stage) }, { scale: 1.02, duration: at.in + 0.85, ease: "power1.out" }, 0)
          .from("[data-foot-name]", { yPercent: 115, stagger: 0.12, duration: 0.55, ease: "power2.out" }, t + 0.1)
          .from("[data-line]", { y: 40, opacity: 0, duration: 0.25 }, at.in + 0.6);
      }}
    >
      <Camera><Scene name="footer" /></Camera>
      <p className="shell absolute inset-x-0 top-[13svh] text-right font-head text-[clamp(4.6rem,min(18.6vw,34svh),20rem)] leading-[0.8] font-medium tracking-[-0.075em] text-ink uppercase">
        <span className="block overflow-clip pt-[0.04em]"><span data-foot-name className="block">Purvajit</span></span>
        <span className="block overflow-clip pt-[0.04em]"><span data-foot-name className="block">Patil</span></span>
      </p>
      <Camera><Front name="footer" /></Camera>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgb(20_2_0/0.92)_8%,transparent_42%)]" />
      <div data-line className="shell absolute inset-x-0 bottom-(--bar) pb-7">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <p className="font-head text-[clamp(1.4rem,2.6vw,2.6rem)] leading-tight font-medium tracking-[-0.03em]">{profile.tagline}</p>
          <p>{profile.status}. <a href={`mailto:${profile.email}`} className="wire whitespace-nowrap">{profile.email}</a></p>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 border-t border-ink/30 pt-5">
          <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-7 gap-y-2">{links.map(([label, href]) => <li key={href}><TransitionLink href={href} className="wire font-head text-sm font-medium uppercase">{label}</TransitionLink></li>)}</ul></nav>
          <ul className="flex gap-x-7">{socials.slice(0, 2).map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="wire text-sm">{s.label}</a></li>)}</ul>
          <p className="flex flex-wrap items-baseline gap-x-5 text-sm text-ink/85">© 2026 {profile.shortName}{credits && <a href={credits} target="_blank" rel="noreferrer" className="wire">Film credits</a>}</p>
          <FilmToggle />
          <button type="button" onClick={() => { scrollToTarget(0); document.getElementById("main")?.focus({ preventScroll: true }); }} className="btn btn-line min-h-11 px-5">Return to top<ArrowUp size={16} aria-hidden="true" /></button>
        </div>
      </div>
    </Act>
  );
}
