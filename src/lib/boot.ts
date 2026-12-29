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

/** Runs in <head> before first paint. Skips the boot screen for returning visitors, deep links, project pages and reduced motion. */
export const bootScript = String.raw`(function(d){try{if(sessionStorage.getItem("booted")||location.hash||/\/projects\//.test(location.pathname)||matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.boot="done"}catch(e){d.dataset.boot="done"}})(document.documentElement)`;
