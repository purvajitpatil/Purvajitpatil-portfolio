import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Media queries shared by every animation. Nothing moves when reduced motion is on. */
export const motion = "(prefers-reduced-motion: no-preference)";
export const motionDesktop = `${motion} and (min-width: 1024px)`;
export const motionPointer = `${motion} and (hover: hover) and (pointer: fine)`;

export { gsap, ScrollTrigger, SplitText };
