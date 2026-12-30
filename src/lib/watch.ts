import { gsap } from "@/lib/gsap";
import { moveTo } from "@/lib/scroll";

/*
 * The page as a film that runs by itself: one steady camera move from the place where the visitor is to the end.
 * It slows down where a scene can be read, and stops as soon as somebody scrolls, touches, clicks or presses a key.
 */
export type Watching = "off" | "running" | "paused";
let state: Watching = "off", end = () => {};
const listeners = new Set<() => void>();
export const watching = () => state;
export const onWatching = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const set = (next: Watching) => { state = next; listeners.forEach((l) => l()); };

/** Screens a second. */
const PACE = 0.42;
/** Within this many screens of a resting point it slows down, there to a tenth. */
const REST = 0.3;
/** Seconds in which it takes up a new speed. */
const SOFT = 0.4;

const { abs, exp, max, min } = Math;

/** How fast the film runs at each place of the page, as a share of its pace. */
function tempo(from: number) {
  const box = (el: Element) => { const { top, height } = el.getBoundingClientRect(); return [top + scrollY, top + scrollY + height] as const; };
  const rests = [...document.querySelectorAll("[data-rest]")].map((el) => box(el)[0]).filter((y) => y > from + 0.1 * innerHeight);
  /* Lists and the resume are read while they pass. */
  const texts = [...document.querySelectorAll<HTMLElement>("[data-pace]")].map((el) => ({ from: box(el)[0], to: box(el)[1] - innerHeight, pace: Number(el.dataset.pace) }));
  return (y: number) => {
    const near = min(1, min(...rests.map((rest) => abs(rest - y))) / (REST * innerHeight));
    return (0.1 + 0.9 * near * near * (3 - 2 * near)) * (texts.find((text) => y > text.from && y < text.to)?.pace ?? 1);
  };
}

export function watch() {
  if (state === "running") return;
  end();
  /* The button of the first scene leaves the screen. If it kept the keyboard, the space bar would press it again. */
  const pressed = document.activeElement;
  if (pressed instanceof HTMLElement && !pressed.closest(".watch")) pressed.blur();
  let y = scrollY, speed = 0;
  const last = document.documentElement.scrollHeight - innerHeight, at = tempo(y);
  const tick = (_time: number, delta: number) => {
    const seconds = min(delta, 60) / 1000;
    speed += (at(y) - speed) * (1 - exp(-seconds / SOFT));
    y = min(last, y + speed * PACE * innerHeight * seconds);
    moveTo(y);
    if (y >= last) stop("off");
  };
  const take = (e: Event) => {
    /* The button stops the film itself. The wheel counts everywhere. */
    if (e.type !== "wheel" && e.target instanceof Element && e.target.closest(".watch")) return;
    /* The space bar only stops the film, it does not also turn a page. */
    if (e instanceof KeyboardEvent && e.key === " ") e.preventDefault();
    stop();
  };
  const hands = ["wheel", "touchstart", "pointerdown", "keydown", "resize"];
  hands.forEach((type) => window.addEventListener(type, take, { capture: true, passive: type !== "keydown" }));
  const away = () => { if (document.hidden) stop(); };
  document.addEventListener("visibilitychange", away);
  gsap.ticker.add(tick);
  end = () => {
    gsap.ticker.remove(tick);
    hands.forEach((type) => window.removeEventListener(type, take, { capture: true }));
    document.removeEventListener("visibilitychange", away);
  };
  set("running");
}

/** After a stop the visitor can go on from the same place. Whoever scrolls on alone does not need that offer any more. */
export function stop(next: Watching = "paused") {
  end();
  end = () => {};
  if (next === "paused") {
    const y = scrollY;
    const onScroll = () => { if (abs(scrollY - y) > max(400, innerHeight)) stop("off"); };
    window.addEventListener("scroll", onScroll, { passive: true });
    end = () => window.removeEventListener("scroll", onScroll);
  }
  set(next);
}
