"use client";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/effects/PageTransition";
import { SoundToggle } from "@/components/navigation/SoundToggle";
import { navigation } from "@/data/navigation";
import { profile, socials } from "@/data/profile";
import { useActiveSection } from "@/hooks/useActiveSection";
import { onBoot } from "@/lib/boot";
import { gsap, motion } from "@/lib/gsap";
import { pauseScroll } from "@/lib/scroll";

export function Navbar() {
  const menu = useRef<HTMLDialogElement>(null);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const active = useActiveSection();
  const path = usePathname();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > innerHeight * 0.7);
      if (Math.abs(y - last) > 6) { setHidden(y > last && y > 500); last = y; }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const off = onBoot(() => mm.add(motion, () => { gsap.from("[data-nav-item]", { y: -24, opacity: 0, stagger: 0.05, delay: 0.7, clearProps: "all" }); }));
    return () => { off(); mm.revert(); };
  }, []);

  const open = () => {
    menu.current?.showModal();
    pauseScroll(true);
    if (matchMedia(motion).matches) gsap.from("[data-menu-item]", { yPercent: 110, duration: 0.8, stagger: 0.06, ease: "power4.out", clearProps: "all" });
  };
  /* Scrolling is released at once: the close event comes too late for the link that was pressed. */
  const close = () => { pauseScroll(false); menu.current?.close(); };
  const mark = <>Purvajit Patil<span className="text-amber">.</span></>;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-[150%] before:bg-[linear-gradient(rgb(8_9_11/0.92),rgb(8_9_11/0.7)_45%,transparent)] before:transition-opacity before:duration-500 focus-within:translate-y-0 ${hidden ? "-translate-y-[150%]" : ""} ${solid ? "" : "before:opacity-0"}`}>
      <nav aria-label="Main" className="shell relative flex h-16 items-center justify-between gap-6 lg:h-20">
        <TransitionLink href="/" data-nav-item className="font-head text-base font-medium tracking-tight uppercase lg:text-lg">{mark}</TransitionLink>
        <div className="flex items-center gap-5 lg:gap-7">
          <ul className="hidden items-center gap-7 lg:flex">
            {navigation.map(({ label, href }) => (
              <li key={href} data-nav-item>
                <TransitionLink href={href} aria-current={(href.startsWith("/#") && active === href.slice(2)) || href === path ? "location" : undefined} className="group relative py-3 font-head text-sm font-medium uppercase">
                  {label}
                  <span className="absolute inset-x-0 bottom-1.5 h-px origin-left scale-x-0 bg-amber transition-transform duration-500 group-hover:scale-x-100 group-aria-[current]:scale-x-100" />
                </TransitionLink>
              </li>
            ))}
            <li data-nav-item><a href={socials[0].href} target="_blank" rel="noreferrer" className="flex items-center gap-1 py-3 font-head text-sm font-medium uppercase transition-colors hover:text-amber">GitHub<ArrowUpRight size={14} aria-hidden="true" /></a></li>
          </ul>
          <SoundToggle />
          <TransitionLink href="/#contact" data-nav-item className="btn btn-line min-h-11 px-5 max-sm:hidden">Let&rsquo;s connect.<ArrowUpRight size={16} aria-hidden="true" /></TransitionLink>
          <button type="button" onClick={open} data-nav-item aria-haspopup="dialog" className="flex min-h-11 items-center gap-2 font-head text-sm font-medium uppercase lg:hidden"><Menu size={20} strokeWidth={1.5} aria-hidden="true" />Menu</button>
        </div>
      </nav>

      <dialog ref={menu} aria-label="Menu" onClose={() => pauseScroll(false)} className="m-0 h-dvh max-h-none w-full max-w-none bg-void text-ink backdrop:bg-void">
        <div className="shell flex min-h-full flex-col justify-between pb-8">
          <div className="flex h-16 items-center justify-between">
            <span className="font-head text-base font-medium tracking-tight uppercase">{mark}</span>
            <button type="button" onClick={close} className="flex min-h-11 items-center gap-2 font-head text-sm font-medium uppercase"><X size={20} strokeWidth={1.5} aria-hidden="true" />Close</button>
          </div>
          <ul className="py-8">
            {[...navigation, { label: "Let’s connect.", href: "/#contact" }].map(({ label, href }) => (
              <li key={href} className="overflow-hidden">
                <TransitionLink data-menu-item href={href} onClick={close} className={`block py-1.5 font-head text-[clamp(2.4rem,min(12vw,9svh),6rem)] leading-none font-medium tracking-[-0.05em] uppercase ${href.endsWith("contact") ? "text-amber" : ""}`}>{label}</TransitionLink>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-6">
            {socials.slice(0, 2).map((s) => <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="wire">{s.label}</a>)}
            <a href={`mailto:${profile.email}`} className="wire">Email</a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
