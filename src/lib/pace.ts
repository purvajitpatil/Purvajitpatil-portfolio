import { gsap } from "@/lib/gsap";

/** Milliseconds from one picture to the next. At 60 pictures a second it is 17, at 40 it is 25. */
const SLOW = 25;
/** So many pictures of a moving page count together: about two seconds on a slow machine. */
const PART = 60;

/** Measures how smoothly the page moves while somebody scrolls. Calls tooSlow() when two parts in a row were jerky. */
export function watchPace(tooSlow: () => void) {
  let until = 0, count = 0, sum = 0, strikes = 0;
  const onScroll = () => { until = performance.now() + 100; };
  const tick = (_time: number, delta: number) => {
    if (document.hidden || performance.now() > until) return;
    sum += Math.min(delta, 250);
    if (++count < PART) return;
    strikes = sum / count > SLOW ? strikes + 1 : 0;
    count = sum = 0;
    if (strikes === 2) { strikes = 0; tooSlow(); }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  gsap.ticker.add(tick);
  return () => { window.removeEventListener("scroll", onScroll); gsap.ticker.remove(tick); };
}
