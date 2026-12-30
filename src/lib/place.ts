import { filmMode } from "@/lib/boot";
import { readFilm, ScrollTrigger } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";

/** Tells the scenes that the window has another size. They are measured in pixels, so they have to be built again. */
export const RESIZED = "window:resized";

/**
 * Keeps the visitor at the same moment of the film when the window changes: a phone that is turned, a zoom, a window that is dragged wider.
 * Phones also change their height while scrolling, when the bar of the browser goes. That does not count.
 */
export function keepPlace() {
  const root = document.documentElement;
  const slack = matchMedia("(hover: none)").matches ? 160 : 0;
  let width = innerWidth, height = innerHeight, y = scrollY, timer = 0;
  let marks: { el: HTMLElement; top: number; height: number }[] = [];
  const changed = () => innerWidth !== width || Math.abs(innerHeight - height) > slack;
  const measure = () => {
    if (changed()) return;
    marks = [...document.querySelectorAll<HTMLElement>(".act, .backdrop, .sheet, .sheet > *")].map((el) => { const box = el.getBoundingClientRect(); return { el, top: box.top + scrollY, height: box.height }; });
  };
  const note = () => { if (!changed()) y = scrollY; };
  const settle = () => {
    if (!changed()) return;
    const mark = marks.findLast((m) => m.top <= y + 1);
    const before = root.dataset.film;
    width = innerWidth; height = innerHeight;
    root.dataset.film = filmMode();
    readFilm();
    window.dispatchEvent(new Event(RESIZED));
    ScrollTrigger.refresh();
    if (mark?.el.isConnected) {
      /* Between scenes and ordinary sections there is no common measure. Then the visitor sees the same section from its beginning. */
      const same = root.dataset.film === before;
      const start = (!same && mark.el.querySelector<HTMLElement>(":scope > [data-rest]")) || mark.el;
      const box = start.getBoundingClientRect();
      y = Math.max(0, box.top + scrollY + (same ? ((y - mark.top) / mark.height) * box.height : 0));
      scrollToTarget(y, true);
    }
    measure();
  };
  const onResize = () => { clearTimeout(timer); timer = window.setTimeout(settle, 220); };
  const ro = new ResizeObserver(measure);
  ro.observe(document.body);
  window.addEventListener("scroll", note, { passive: true });
  window.addEventListener("resize", onResize);
  return () => { clearTimeout(timer); ro.disconnect(); window.removeEventListener("scroll", note); window.removeEventListener("resize", onResize); };
}
