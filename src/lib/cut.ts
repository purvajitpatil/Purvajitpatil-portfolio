import type { gsap } from "@/lib/gsap";

/** How a scene opens on top of the one before it. */
export type Cut = "slit" | "shutter" | "iris" | "dissolve";

/** Length of a cut in screens of scrolling. The same number is in the height of every scene. */
export const CUT = 0.9;
/** Length of a dissolve. The picture beneath has gone by then. */
export const DISSOLVE = 0.45;

/**
 * Opens a stage at the start of a scrubbed timeline that is counted in screens.
 *
 * The stage lies in a frame that hides what is outside (.cut). The frame grows, and the stage in it moves back by as much,
 * so the picture stands still while the edge travels. The graphics card has its pictures already, and only learns a new edge.
 * The shorter way, a clip-path that changes with the scroll, makes the browser draw a mask as large as the screen in every frame.
 *
 * Each opening has a line of light on its edge, except the dissolve. "from" is the centre of the iris.
 * Returns what draws the state of the timeline, and what takes everything back.
 */
export function openStage(tl: gsap.core.Timeline, cut: Cut, from: string, stage: HTMLElement, light: HTMLElement | null) {
  const root = stage.closest<HTMLElement>("[data-cut]")!, frame = stage.parentElement!;
  const at = 0.002, state = { open: 0 };
  tl.fromTo(state, { open: 0 }, { open: 1, duration: cut === "dissolve" ? DISSOLVE : CUT, ease: cut === "dissolve" ? "none" : cut === "iris" ? "power2.in" : "power2.inOut" }, at);

  /* Whole pixels everywhere: then the stage lands exactly where it was, and nothing has to be painted again. */
  const { round, hypot, min, SQRT2 } = Math;
  const width = stage.offsetWidth, height = stage.offsetHeight;
  const share = from.split(" ").map((v) => parseFloat(v) / 100) as [number, number];
  const x = round(width * share[0]), y = round(height * share[1]);
  const radius = (1.3 * hypot(width, height)) / SQRT2;
  const lines = light ? ([...light.children] as HTMLElement[]) : [];
  const ring = cut === "iris" ? (lines[0]?.offsetWidth ?? 0) / 2 : 0;
  let last = -1;

  const place = (el: HTMLElement, left: number, top: number, w: number, h: number) => { Object.assign(el.style, { inset: "auto", left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` }); };
  const clear = () => {
    for (const el of [frame, stage]) Object.assign(el.style, { inset: "", left: "", top: "", width: "", height: "" });
    frame.style.borderRadius = "";
    if (cut === "dissolve") stage.style.opacity = "";
    if (light) light.style.visibility = "";
  };

  const draw = () => {
    const { open } = state;
    if (open === last) return;
    const moved = last > 0 && last < 1;
    last = open;
    root.toggleAttribute("data-open", open > 0);
    if (open === 0 || open === 1) { clear(); return; }
    if (cut === "dissolve") { stage.style.opacity = String(open); return; }
    if (!moved) {
      if (cut === "iris") frame.style.borderRadius = "50%";
      if (light) light.style.visibility = "visible";
    }
    const r = round(open * radius), dx = round((open * width) / 2), dy = round((open * height) / 2);
    const [left, top, w, h] = cut === "iris" ? [x - r, y - r, 2 * r, 2 * r] : cut === "slit" ? [round(width / 2) - dx, 0, 2 * dx, height] : [0, round(height / 2) - dy, width, 2 * dy];
    place(frame, left!, top!, w!, h!);
    place(stage, -left!, -top!, width, height);
    if (!light) return;
    light.style.opacity = String(min(1, (1 - open) * 4));
    lines.forEach((line, i) => {
      const side = i ? 1 : -1;
      line.style.transform = cut === "slit" ? `translateX(${side * dx}px)` : cut === "shutter" ? `translateY(${side * dy}px)` : `translate(${x}px, ${y}px) scale(${r / (ring * 0.985)})`;
    });
  };
  return { draw, clear: () => { clear(); root.removeAttribute("data-open"); } };
}
