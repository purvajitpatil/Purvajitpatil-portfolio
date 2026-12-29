"use client";
import { ArrowUp } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { TransitionLink } from "@/components/effects/PageTransition";
import { profile, socials } from "@/data/profile";
import { useMotion } from "@/hooks/useMotion";
import { gsap, motion } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";

const links = [["About", "/#about"], ["Projects", "/#projects"], ["Skills", "/#skills"], ["Contact", "/#contact"]] as const;

export function Footer() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, (mm, el) => {
    mm.add(motion, () => {
      gsap.from("[data-foot-name]", { yPercent: 60, opacity: 0, scrollTrigger: { trigger: el, start: "top 60%", end: "bottom bottom", scrub: 0.6 } });
      gsap.from("[data-foot-sky]", { yPercent: -18, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } });
    });
  });
  return (
    <footer ref={root} className="relative flex min-h-[92svh] flex-col overflow-clip">
      <div data-foot-sky aria-hidden="true" className="absolute inset-0">
        <Image src="/images/dust.webp" alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#07090d,rgb(7_9_13/0.15)_35%,rgb(7_9_13/0.4)_62%,#07090d_96%)]" />
      <div className="shell relative mt-auto pt-[34svh] pb-8">
        <p data-foot-name className="font-display text-[clamp(2.3rem,9.6vw,9.75rem)] leading-[0.98] uppercase">Purvajit<br />Patil.</p>
        <p className="lead mt-4">Engineered with curiosity.</p>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-12 gap-y-6 border-t border-ink/25 pt-6">
          <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-7 gap-y-2">{links.map(([label, href]) => <li key={href}><TransitionLink href={href} className="label wire">{label}</TransitionLink></li>)}</ul></nav>
          <ul className="flex flex-wrap gap-x-7 gap-y-2">{socials.slice(0, 2).map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="label wire">{s.label}</a></li>)}</ul>
          <button type="button" onClick={() => { scrollToTarget(0); document.getElementById("main")?.focus({ preventScroll: true }); }} className="btn btn-line">Back to top<ArrowUp size={16} aria-hidden="true" /></button>
        </div>
        <p className="mt-6 text-sm text-ink/75">© 2026 {profile.shortName}. All artwork on this site is original.</p>
      </div>
    </footer>
  );
}
