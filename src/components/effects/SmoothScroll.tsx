"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, motion, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/scroll";

/** Lenis on devices with a mouse. Touch keeps its native scrolling. */
export function SmoothScroll() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(`${motion} and (pointer: fine)`, () => {
      const lenis = new Lenis({ lerp: 0.11 });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(tick);
        setLenis(null);
        lenis.destroy();
      };
    });
    return () => mm.revert();
  }, []);
  return null;
}
