"use client";
import { useRef, type ElementType, type ReactNode } from "react";
import { useMotion } from "@/hooks/useMotion";
import { gsap, motion, SplitText } from "@/lib/gsap";

type Props = { children: ReactNode; className?: string; as?: ElementType; id?: string };

/** Heading whose lines rise out of a mask when it enters the screen. */
export function SplitHeading({ children, className, as: Tag = "h2", id }: Props) {
  const ref = useRef<HTMLElement>(null);
  useMotion(ref, (mm, el) => {
    mm.add(motion, () => {
      const split = SplitText.create(el, {
        type: "lines,chars", mask: "lines", linesClass: "line", autoSplit: true,
        onSplit: (self) => gsap.from(self.chars, {
          yPercent: 115, duration: 1, stagger: 0.018, ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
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
        scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 60%", scrub: 0.4 },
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
        y: 36, opacity: 0, stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 86%", once: true },
      });
    });
  });
  return <Tag ref={ref} id={id} className={className}>{children}</Tag>;
}

/** An image frame that opens from a slit, while the picture settles and drifts with the scroll. */
export function Shutter({ children, className, from = "left" }: Props & { from?: "left" | "bottom" }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(ref, (mm, el) => {
    mm.add(motion, () => {
      const inner = el.firstElementChild;
      gsap.from(el, {
        clipPath: from === "left" ? "inset(0% 100% 0% 0%)" : "inset(100% 0% 0% 0%)",
        duration: 1.3, ease: "power4.inOut", clearProps: "clipPath",
        scrollTrigger: { trigger: el, start: "top 82%", once: true },
      });
      gsap.fromTo(inner, { yPercent: -1.8, scale: 1.04 }, {
        yPercent: 1.8, scale: 1.04, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
  });
  return <div ref={ref} className={`overflow-hidden ${className ?? ""}`}><div className="h-full w-full">{children}</div></div>;
}
