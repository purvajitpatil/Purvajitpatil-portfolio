import type Lenis from "lenis";
import { CUT } from "@/lib/cut";

/* Lenis already subtracts the scroll-padding of the page (5rem), which the sections do not need. */
let lenis: Lenis | null = null;
export const setLenis = (instance: Lenis | null) => { lenis = instance; };
export const pauseScroll = (paused: boolean) => {
  if (paused) lenis?.stop(); else lenis?.start();
  /* Touch screens scroll without Lenis. The bar of the browser stays where it is, because only the overflow changes. */
  document.documentElement.style.overflow = paused ? "hidden" : "";
};

/** A scene that holds the screen is read at its resting point, not where it begins. */
const restingPoint = (target: string) => {
  const rest = document.documentElement.dataset.film === "full" ? document.querySelector<HTMLElement>(`${target} [data-rest]`) : null;
  return rest ? rest.getBoundingClientRect().top + window.scrollY : null;
};

/** Where a section takes the screen: in the middle of its cut, or halfway up when it scrolls in. */
export function takesScreen(section: HTMLElement) {
  const top = section.getBoundingClientRect().top;
  const cut = section.matches("[data-cut]") ? section : section.querySelector("[data-cut]");
  const opens = document.documentElement.dataset.film === "full" && cut && Math.abs(cut.getBoundingClientRect().top - top) < 2;
  return Math.max(0, top + window.scrollY + innerHeight * (opens ? CUT / 2 : -0.5));
}

/** One step of a movement that somebody else plans. */
export const moveTo = (y: number) => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); };

export function scrollToTarget(where: string | number, immediate = false) {
  const target = typeof where === "string" ? restingPoint(where) ?? where : where;
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(target, { immediate, force: true, offset: typeof target === "string" ? 80 : 0 });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else document.querySelector(target)?.scrollIntoView();
}
