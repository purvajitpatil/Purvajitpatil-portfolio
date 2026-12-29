import type Lenis from "lenis";

/* Lenis already subtracts the scroll-padding of the page (5rem), which the sections do not need. */
let lenis: Lenis | null = null;
export const setLenis = (instance: Lenis | null) => { lenis = instance; };
export const pauseScroll = (paused: boolean) => { if (paused) lenis?.stop(); else lenis?.start(); };

export function scrollToTarget(target: string | number, immediate = false) {
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(target, { immediate, force: true, offset: typeof target === "string" ? 80 : 0 });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else document.querySelector(target)?.scrollIntoView();
}
