/** The hero waits for this event, so that it is revealed after the boot screen. */
const EVENT = "boot:done";

export const bootIsDone = () => document.documentElement.dataset.boot === "done";

export function finishBoot() {
  if (bootIsDone()) return;
  document.documentElement.dataset.boot = "done";
  try {
    sessionStorage.setItem("booted", "1");
  } catch {
    /* Storage can be blocked; the boot screen then shows again next time. */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function onBoot(run: () => void) {
  if (bootIsDone()) {
    run();
    return () => {};
  }
  window.addEventListener(EVENT, run, { once: true });
  return () => window.removeEventListener(EVENT, run);
}

/** Scenes need a window of at least this height. In a lower one the page is a row of ordinary sections. */
const LOW = 520;
export const filmMode = () => (document.documentElement.dataset.motion === "full" && innerHeight >= LOW ? "full" : "none");

/**
 * Runs in <head> before first paint. Skips the boot screen for returning visitors, deep links, project pages and reduced motion.
 * If the rest of the script never arrives, the page falls back to ordinary sections.
 */
export const bootScript = String.raw`(function(d){var r=matchMedia("(prefers-reduced-motion: reduce)").matches;try{var m=localStorage.getItem("motion");if(m)r=m!=="full"}catch(e){}d.dataset.motion=r?"reduce":"full";d.dataset.film=!r&&innerHeight>=${LOW}?"full":"none";try{if(sessionStorage.getItem("booted")||location.hash||/\/projects\//.test(location.pathname)||r)d.dataset.boot="done"}catch(e){d.dataset.boot="done"}setTimeout(function(){if(!d.dataset.ready){d.dataset.film="none";d.dataset.boot="done"}},9000)})(document.documentElement)`;

/** Visitors whose system asks for less motion can still choose the full version, and go back. */
export function chooseMotion(full: boolean) {
  try { localStorage.setItem("motion", full ? "full" : "reduce"); sessionStorage.setItem("booted", "1"); } catch { /* The choice then lasts for this page only. */ }
  location.reload();
}
