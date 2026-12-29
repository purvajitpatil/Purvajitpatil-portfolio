"use client";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/effects/PageTransition";
import { navigation } from "@/data/navigation";
import { profile, socials } from "@/data/profile";
import { onBoot } from "@/lib/boot";
import { gsap, motion } from "@/lib/gsap";
import { pauseScroll } from "@/lib/scroll";
import { SoundToggle } from "./SoundToggle";

export function Navbar() {
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 80);
      if (Math.abs(y - last) > 6) { setHidden(y > last && y > 500); last = y; }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(`/#${e.target.id}`); }),
      { rootMargin: "-45% 0px -50%" },
    );
    document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
    return () => { window.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const off = onBoot(() => mm.add(motion, () => { gsap.from("[data-nav-item]", { y: -24, opacity: 0, stagger: 0.05, delay: 0.5, clearProps: "all" }); }));
    return () => { off(); mm.revert(); };
  }, []);

  const open = () => {
    menu.current?.showModal();
    pauseScroll(true);
    if (matchMedia(motion).matches) gsap.from("[data-menu-item]", { yPercent: 110, duration: 0.7, stagger: 0.05, ease: "power4.out", clearProps: "all" });
  };
  const close = () => menu.current?.close();

  return (
    <header
      ref={header}
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color] duration-500 focus-within:translate-y-0 ${hidden ? "-translate-y-full" : ""} ${solid ? "bg-void/90" : ""}`}
    >
      <nav aria-label="Main" className="shell flex h-16 items-center justify-between gap-6 lg:h-20">
        <TransitionLink href="/" data-nav-item className="font-head text-lg font-semibold tracking-tight">
          Purvajit<span className="text-amber">.</span>
        </TransitionLink>
        <ul className="hidden items-center gap-8 lg:flex">
          {navigation.map(({ label, href }) => (
            <li key={href} data-nav-item>
              <TransitionLink href={href} aria-current={active === href ? "location" : undefined} className="label group relative py-3 text-ink/80 transition-colors hover:text-ink aria-[current]:text-cyan">
                {label}
                <span className="absolute inset-x-0 bottom-2 h-px origin-left scale-x-0 bg-cyan transition-transform duration-500 group-aria-[current]:scale-x-100" />
              </TransitionLink>
            </li>
          ))}
        </ul>
        <div data-nav-item className="flex items-center gap-5">
          <SoundToggle className="max-sm:hidden" />
          <button type="button" onClick={open} aria-haspopup="dialog" className="label flex min-h-11 items-center gap-2 lg:hidden"><Menu size={20} strokeWidth={1.5} aria-hidden="true" />Menu</button>
        </div>
      </nav>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClose={() => pauseScroll(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-void text-ink backdrop:bg-void"
      >
        <div className="shell flex min-h-full flex-col justify-between pb-10">
          <div className="flex h-16 items-center justify-between">
            <span className="font-head text-lg font-semibold tracking-tight">Purvajit<span className="text-amber">.</span></span>
            <button type="button" onClick={close} className="label flex min-h-11 items-center gap-2"><X size={20} strokeWidth={1.5} aria-hidden="true" />Close</button>
          </div>
          <ul className="py-8">
            {navigation.map(({ label, href }) => (
              <li key={href} className="overflow-hidden border-b border-line">
                <TransitionLink data-menu-item href={href} onClick={close} className="block py-3 font-head text-[clamp(2rem,10vw,3.5rem)] leading-tight font-semibold tracking-tight uppercase">{label}</TransitionLink>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {socials.slice(0, 2).map((s) => <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="label wire">{s.label}</a>)}
            <a href={`mailto:${profile.email}`} className="label wire">Email</a>
            <SoundToggle className="sm:hidden" />
          </div>
        </div>
      </dialog>
    </header>
  );
}
