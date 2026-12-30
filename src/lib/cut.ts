import type { gsap } from "@/lib/gsap";

/** How a scene opens on top of the one before it. */
export type Cut = "slit" | "shutter" | "iris" | "dissolve";

/** Length of a cut in screens of scrolling. The same number is in the height of every scene. */
export const CUT = 0.9;
/** Length of a dissolve. The picture beneath has gone by then. */
export const DISSOLVE = 0.45;

/**
 * Opens a stage at the start of a scrubbed timeline that is counted in screens.
 * Each opening has a line of light on its edge, except the dissolve. "from" is the centre of the iris.
 */
export function openStage(tl: gsap.core.Timeline, cut: Cut, from: string, stage: HTMLElement, light: HTMLElement | null) {
  const at = 0.002;
  /* Until then only the pictures are hidden. The text is behind the closed cut, where the keyboard and screen readers can reach it. */
  const pictures = stage.querySelectorAll("[data-cam]");
  if (pictures.length) tl.set(pictures, { visibility: "visible" }, at);
  if (cut === "dissolve") { tl.set(stage, { clipPath: "inset(0%)" }, at).fromTo(stage, { opacity: 0 }, { opacity: 1, duration: DISSOLVE, ease: "none" }, at); return; }
  const ease = cut === "iris" ? "power2.in" : "power2.inOut";
  const shape = { slit: ["inset(0% 50% 0% 50%)", "inset(0% 0% 0% 0%)"], shutter: ["inset(50% 0% 50% 0%)", "inset(0% 0% 0% 0%)"], iris: [`circle(0% at ${from})`, `circle(130% at ${from})`] }[cut];
  tl.fromTo(stage, { clipPath: shape[0] }, { clipPath: shape[1], duration: CUT, ease }, at);
  if (!light) return;
  tl.set(light, { visibility: "visible" }, at);
  if (cut === "slit") tl.fromTo(light, { left: "50%", right: "50%" }, { left: "0%", right: "0%", duration: CUT, ease }, at);
  if (cut === "shutter") tl.fromTo(light, { top: "50%", bottom: "50%" }, { top: "0%", bottom: "0%", duration: CUT, ease }, at);
  if (cut === "iris") {
    const [x, y] = from.split(" ").map((v) => parseFloat(v) / 100) as [number, number];
    const radius = (1.3 * Math.hypot(stage.offsetWidth, stage.offsetHeight)) / Math.SQRT2;
    tl.set(light, { width: radius * 2, height: radius * 2, left: stage.offsetWidth * x - radius, top: stage.offsetHeight * y - radius }, at);
    tl.fromTo(light, { scale: 0 }, { scale: 1, duration: CUT, ease }, at);
  }
  tl.to(light, { opacity: 0, duration: 0.2, ease: "none" }, CUT - 0.25).set(light, { visibility: "hidden" }, CUT);
}
