"use client";
import { useEffect, useLayoutEffect, type RefObject } from "react";
import { gsap } from "@/lib/gsap";
import { RESIZED } from "@/lib/place";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Runs animations scoped to an element and reverts them on unmount.
 * Work starts when the element is within one and a half screens, which keeps the first load light,
 * and after the fonts, because split text is measured by line.
 * "measured" animations contain sizes in pixels and are set up again when the window changes.
 */
export function useMotion(scope: RefObject<HTMLElement | null>, setup: (mm: gsap.MatchMedia, root: HTMLElement) => void, measured = false) {
  useIsoLayoutEffect(() => {
    const root = scope.current;
    if (!root) return;
    let mm: gsap.MatchMedia | undefined;
    let alive = true;
    const start = () => {
      if (!alive) return;
      mm = gsap.matchMedia(root);
      setup(mm, root);
    };
    const again = () => { if (mm) { mm.revert(); start(); } };
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      if (document.fonts.status === "loaded") start();
      else document.fonts.ready.then(start);
    }, { rootMargin: "150% 0px" });
    io.observe(root);
    if (measured) window.addEventListener(RESIZED, again);
    return () => {
      alive = false;
      io.disconnect();
      window.removeEventListener(RESIZED, again);
      mm?.revert();
    };
    // The setup runs once per mount on purpose.
  }, []);
}
