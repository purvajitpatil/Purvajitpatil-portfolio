"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, motion, ScrollTrigger } from "@/lib/gsap";
import { keepPlace } from "@/lib/place";
import { scrollToTarget, setLenis } from "@/lib/scroll";

/** Lenis on devices with a mouse. Touch keeps its native scrolling. Also tells the script in <head> that everything has loaded. */
export function SmoothScroll() {
  useEffect(() => {
    document.documentElement.dataset.ready = "true";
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
    const stay = keepPlace();
    return () => { stay(); mm.revert(); };
  }, []);

  /* The browser jumps to where a scene begins. A shared link should open where it can be read. After a reload the browser goes back to the old place by itself. */
  useEffect(() => {
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const { hash } = location;
    if (visit && visit.type !== "navigate") return;
    if (document.getElementById(hash.slice(1))) document.fonts.ready.then(() => requestAnimationFrame(() => scrollToTarget(hash, true)));
  }, []);
  return null;
}
