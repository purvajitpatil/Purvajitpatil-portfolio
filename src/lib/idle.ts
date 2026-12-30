import { onBoot } from "@/lib/boot";

/*
 * Work that can wait for a moment in which nothing moves, one piece at a time.
 * Setting up a scene, with its headings split into letters and everything measured, takes a few hundredths of a second. In the middle of a scroll that would be a jerk.
 */
const jobs = new Set<() => void>();
/** The page has to stand still for this long, in milliseconds. */
const REST = 250;
let moved = -REST, awake = false, waiting = false;

const free = (run: () => void) => { if (typeof requestIdleCallback === "function") requestIdleCallback(run); else setTimeout(run, 60); };
function wait() {
  if (waiting || !awake || !jobs.size) return;
  waiting = true;
  const still = performance.now() - moved;
  if (still < REST) setTimeout(next, REST - still); else free(next);
}
function next() {
  waiting = false;
  const [job] = jobs;
  if (job && performance.now() - moved >= REST) { jobs.delete(job); job(); }
  wait();
}

if (typeof window !== "undefined") {
  const wake = () => { awake = true; wait(); };
  window.addEventListener("scroll", () => { moved = performance.now(); }, { passive: true });
  /* With a mouse as soon as the first shot has come up. A phone scrolls without the help of this script, so there it waits until somebody touches the page. */
  if (matchMedia("(pointer: fine)").matches) onBoot(() => setTimeout(wake, 1400)); else window.addEventListener("touchstart", wake, { once: true, passive: true });
}

/** Runs a job in a quiet moment. Returns what takes it off the list again. */
export function whenIdle(job: () => void) {
  jobs.add(job);
  wait();
  return () => { jobs.delete(job); };
}
