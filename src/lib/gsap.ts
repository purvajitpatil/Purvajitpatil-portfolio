import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "power3.out", duration: 1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/*
 * The script in <head> writes the choice to <html> before anything runs: data-motion follows the system
 * setting or the visitor's own choice, data-film is set when the window is also tall enough for full-screen scenes.
 */
const has = (key: "motion" | "film") => typeof document !== "undefined" && document.documentElement.dataset[key] === "full";
const ALWAYS = "(min-width: 1px)", NEVER = "(max-width: 0px)";

/** Media queries shared by every animation. Nothing moves when reduced motion is on. */
export const motion = has("motion") ? ALWAYS : NEVER;
/** Scenes that hold the screen while the camera moves. A window that gets too low ends them, see lib/place.ts. */
export let film = has("film") ? ALWAYS : NEVER;
export const readFilm = () => { film = has("film") ? ALWAYS : NEVER; };
/** How a scene follows the scroll. With a mouse Lenis already smooths the wheel, and a second delay behind it would feel heavy. A finger moves the page in steps, which this evens out. */
export const scrub = () => (matchMedia("(pointer: fine)").matches ? true : 0.35);
export const motionPointer = `${motion} and (hover: hover) and (pointer: fine)`;

export { gsap, ScrollTrigger, SplitText };
