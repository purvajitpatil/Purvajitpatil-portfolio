"use client";
import { useRef, type ElementType, type ReactNode } from "react";
import { useMotion } from "@/hooks/useMotion";
import { gsap, motion, scrub, SplitText } from "@/lib/gsap";

type Props = { children: ReactNode; className?: string; as?: ElementType; id?: string; silent?: boolean };

/** Heading whose lines rise out of a mask when it enters the screen. "silent" is for text whose parent already has the accessible name. */
export function SplitHeading({ children, className, as: Tag = "h2", id, silent }: Props) {
  const ref = useRef<HTMLElement>(null);
  useMotion(ref, (mm, el) => {
    mm.add(motion, () => {
      const split = SplitText.create(el, {
        type: "lines,chars", mask: "lines", linesClass: "line", autoSplit: true, aria: silent ? "none" : "auto",
        onSplit: (self) => gsap.from(self.chars, {
          yPercent: 115, duration: 1.1, stagger: 0.016, ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        }),
      });
      return () => split.revert();
    });
  });
  return <Tag ref={ref} id={id} className={className}>{children}</Tag>;
}

/** Text that lights up word by word as it is scrolled through. */
export function ReadAlong({ children, className }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  useMotion(ref, (mm, el) => {
    mm.add(motion, () => {
      const split = SplitText.create(el, { type: "words", aria: "none" });
      gsap.from(split.words, {
        opacity: 0.52, stagger: 0.05, ease: "none",
        scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 60%", scrub: scrub() },
      });
      return () => split.revert();
    });
  });
  return <p ref={ref} className={className}>{children}</p>;
}

/** Direct children rise one after the other. */
export function Rise({ children, className, as: Tag = "div", id }: Props) {
  const ref = useRef<HTMLElement>(null);
  useMotion(ref, (mm, el) => {
    mm.add(motion, () => {
      gsap.from(el.children, {
        y: 36, opacity: 0, stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });
  });
  return <Tag ref={ref} id={id} className={className}>{children}</Tag>;
}

/** The motif of the site: a slit of light in the dark that widens into a picture. */
export function Aperture({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(ref, (mm, el) => {
    mm.add(motion, () => {
      gsap.timeline({ scrollTrigger: { trigger: el, start: "top 78%", once: true } })
        .fromTo(el, { clipPath: "inset(0% 44% 0% 44%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", clearProps: "clipPath" })
        .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "none", clearProps: "opacity" }, 0);
    });
  });
  return <div ref={ref} className={`overflow-hidden ${className}`}>{children}</div>;
}

/** A screen that lies flat in the dark and stands up as it is scrolled into view. */
export function StandUp({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(ref, (mm, el) => {
    mm.add(motion, () => {
      gsap.from(el.firstElementChild, { rotateX: 42, scale: 0.86, y: 80, transformPerspective: 1400, transformOrigin: "50% 100%", ease: "none", scrollTrigger: { trigger: el, start: "top 100%", end: "top 25%", scrub: scrub() } });
    });
  });
  return <div ref={ref} className={className}>{children}</div>;
}
