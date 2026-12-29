"use client";
import Image from "next/image";
import { useRef } from "react";
import { SplitHeading } from "@/components/effects/Motion";
import { profile, socials } from "@/data/profile";
import { useMotion } from "@/hooks/useMotion";
import { gsap, motion } from "@/lib/gsap";
import { ContactForm } from "./ContactForm";

export function Contact() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, (mm, el) => {
    mm.add(motion, () => {
      gsap.fromTo("[data-street]", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.timeline({ scrollTrigger: { trigger: "[data-terminal]", start: "top 78%", once: true } })
        .from("[data-terminal]", { clipPath: "inset(49% 0% 49% 0%)", duration: 0.9, ease: "power4.inOut", clearProps: "clipPath" })
        .from("[data-boot-line]", { opacity: 0, duration: 0.01, stagger: 0.28 }, 0.7);
    });
  });
  return (
    <section ref={root} id="contact" tabIndex={-1} aria-labelledby="contact-title" className="relative overflow-clip py-28 outline-none lg:py-44">
      <div data-street aria-hidden="true" className="absolute -inset-y-[10%] inset-x-0">
        <Image src="/images/street.webp" alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#07090d,rgb(7_9_13/0.72)_25%,rgb(7_9_13/0.72)_75%,#07090d)]" />
      <div className="shell relative grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SplitHeading id="contact-title" className="headline text-[clamp(2.05rem,9.6vw,5rem)] lg:text-[clamp(3rem,5.4vw,6rem)]">Let&rsquo;s build something extraordinary.</SplitHeading>
          <p className="lead mt-8 max-w-md">Have an idea worth bringing to life? Let&rsquo;s make it happen.</p>
          <a href={`mailto:${profile.email}`} className="wire mt-10 inline-block font-head text-xl font-medium break-all text-amber lg:text-3xl">{profile.email}</a>
          <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-3">
            {socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="label wire">{s.label}</a></li>)}
          </ul>
        </div>
        <div className="lg:col-span-5">
          <div data-terminal className="border border-cyan/40 bg-void/90">
            <div className="scanlines border-b border-cyan/30 px-6 py-4 font-mono text-sm text-cyan sm:px-8" aria-hidden="true">
              <p data-boot-line>Opening channel to Purvajit...</p>
              <p data-boot-line className="caret">Connection established.</p>
            </div>
            <div className="px-6 py-8 sm:px-8"><ContactForm /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
