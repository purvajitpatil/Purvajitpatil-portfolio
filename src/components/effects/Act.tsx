"use client";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { PHONE, type Centre } from "@/data/media";
import { setLive } from "@/hooks/useFilm";
import { useMotion } from "@/hooks/useMotion";
import { CUT, openStage, type Cut } from "@/lib/cut";
import { film, gsap, scrub, ScrollTrigger } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";

/** Moments of a scene, in screens of scrolling from its start. */
export type Times = { in: number; hold: number; out: number; rest: number; end: number };

/* How long the scene stays under the next one: a cut opens on top of it, a sheet slides over it, or nothing follows. */
const OUT = { cut: CUT, sheet: 1, nothing: 0 };

type Props = {
  id?: string; labelledBy?: string; label?: string; as?: "section" | "article" | "footer";
  /** The cut into this scene. Leave it out for a scene that scrolls in after an ordinary section. */
  cut?: Cut;
  /** What comes on top of it at the end. */
  next?: keyof typeof OUT;
  /** Screens of scrolling while the scene has the screen for itself. */
  hold?: number;
  /** Where in the hold everything can be read. Menu links and the keyboard go here. */
  rest?: number;
  /** Its text is much taller than the screen and rolls up like the credits of a film, with a moment of rest at the end. */
  credits?: boolean;
  /** The chord of this scene, see lib/sound.ts. */
  score?: string;
  /** Centre of the iris. */
  from?: Centre;
  /** Adds to a timeline that is counted in screens of scrolling. */
  play?: (tl: gsap.core.Timeline, stage: HTMLElement, at: Times) => void | (() => void);
  className?: string; children: ReactNode;
};

/** The light on the edge of an opening: one line on each side, or a ring. */
export const CutLight = ({ cut }: { cut?: Cut }) => !cut || cut === "dissolve" ? null : <i aria-hidden="true" className={`cut-light cut-light-${cut}`}><b />{cut !== "iris" && <b />}</i>;

/**
 * Marks a scene that is about to open, or has just been covered, with data-soon. The browser draws its pictures and letters then, while they are still hidden,
 * so that the first moments of a cut do not have more to do than the rest. Returns what takes the mark back.
 */
export function soon(root: HTMLElement, opens: boolean) {
  const mark = ScrollTrigger.create({ trigger: root, start: opens ? "top 65%" : "top 130%", end: "bottom 60%", onToggle: (self) => root.toggleAttribute("data-soon", self.isActive) });
  root.toggleAttribute("data-soon", mark.isActive);
  return () => root.removeAttribute("data-soon");
}

/** The text of a scene, marked with data-text: the height it has on the screen, and how many pixels of it lie below the edge. */
function measureText(root: HTMLElement) {
  const text = root.querySelector<HTMLElement>("[data-text]");
  const screen = text ? parseFloat(getComputedStyle(text).minHeight) : innerHeight;
  return { text, screen, below: text ? Math.max(0, text.offsetHeight - screen) : 0 };
}

/* The link that has the keyboard. A browser reports it once more when the visitor comes back to the tab, which is no reason to move the page. */
let focused: EventTarget | null = null;

/**
 * A scene that holds the screen while the camera moves. The next one opens on top of it,
 * so the cut is part of the scroll. Without script, on very low windows and with reduced motion it is an ordinary section.
 */
export function Act({ id, labelledBy, label, as: Tag = "section", cut, next = "cut", hold = 1.2, rest = 0.6, credits, from = "50% 50%", score, play, className = "", children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const start = cut ? CUT : 0;
  const times: Times = { in: start, hold, out: OUT[next], rest: start + hold * rest, end: start + hold + OUT[next] };
  /** Text that is taller than the window moves up after the resting point, at the speed of the scroll if there is time for it. */
  const reading = (below: number, screen: number) => {
    const room = start + hold - times.rest;
    return credits ? gsap.utils.clamp(0.75 * (room - 0.3), room - 0.3, below / screen) : Math.min(below / screen, room);
  };

  useMotion(ref, (mm, root) => {
    const stage = root.querySelector<HTMLElement>(".act-stage")!;
    mm.add(film, () => {
      let opening: ReturnType<typeof openStage> | undefined;
      const arrive = () => { const t = tl.time(); stage.toggleAttribute("data-arriving", t > 0 && t < times.rest); };
      const tl = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: { trigger: root, start: "top top", end: () => `+=${root.offsetHeight - stage.offsetHeight}`, scrub: scrub(), onRefresh: () => { opening?.draw(); arrive(); } },
        onUpdate: () => { opening?.draw(); arrive(); },
      });
      if (cut) opening = openStage(tl, cut, typeof from === "string" ? from : from[matchMedia(PHONE).matches ? 1 : 0], stage, root.querySelector<HTMLElement>(".cut-light"));
      const undo = play?.(tl, stage, times);
      const { text, screen, below } = measureText(root);
      if (below) {
        /* In whole pixels of the screen, or the text would be a little soft wherever it stops. */
        const roll = { duration: reading(below, screen), modifiers: { y: (y: string) => `${Math.round(parseFloat(y) * devicePixelRatio) / devicePixelRatio}px` } };
        text!.style.willChange = "transform";
        tl.to(text, { y: -below, ...roll }, times.rest);
        /* What is marked with data-pin stays on the screen while the rest of the text moves, if it stands beside it. */
        const pin = text!.querySelector<HTMLElement>("[data-pin]");
        if (pin && getComputedStyle(pin).position === "absolute") tl.to(pin, { y: below, ...roll }, times.rest);
      }
      if (next === "sheet") tl.to(stage, { opacity: 0.35 }, times.end - 1);
      tl.to({}, { duration: 0.001 }, times.end - 0.001);
      /* Runs through once unseen, so that every tween has its starting state before the scene opens. */
      const now = tl.progress();
      tl.progress(1, true).progress(now, true);
      opening?.draw();
      arrive();
      const live = ScrollTrigger.create({ trigger: root, start: cut ? "top top" : "top bottom", end: next === "nothing" ? "bottom top" : "bottom bottom", onToggle: (self) => setLive(stage, self.isActive) });
      setLive(stage, live.isActive);
      const far = soon(root, Boolean(cut));
      return () => { undo?.(); opening?.clear(); if (text) text.style.willChange = ""; setLive(stage, null); far(); };
    });
  }, true);

  return (
    <Tag
      ref={ref as never} id={id} tabIndex={id ? -1 : undefined} aria-labelledby={labelledBy} aria-label={label} data-cut={cut} data-score={score} data-pace={credits ? 0.45 : undefined}
      style={{ "--in": times.in, "--hold": hold, "--out": times.out, "--rest": rest, "--lap": cut ? 1 : 0 } as CSSProperties}
      className="act outline-none"
      onFocus={(e) => {
        /* The keyboard can reach a link before the camera has. */
        const root = e.currentTarget, link = e.target as HTMLElement;
        if (link === root || link === focused || document.documentElement.dataset.film !== "full" || !link.matches(":focus-visible")) return;
        focused = link;
        const { text, screen, below } = measureText(root);
        let top = root.querySelector<HTMLElement>(":scope > [data-rest]")!.getBoundingClientRect().top;
        if (below && text!.contains(link)) {
          let bottom = link.offsetHeight + 24;
          for (let el: HTMLElement | null = link; el && el !== text; el = el.offsetParent as HTMLElement | null) bottom += el.offsetTop;
          top += (Math.min(below, Math.max(0, bottom - screen)) / below) * reading(below, screen) * screen;
        }
        if (Math.abs(top) > screen * (below ? 0.08 : hold * 0.4)) scrollToTarget(top + scrollY, true);
      }}
      onBlur={() => { if (document.hasFocus()) focused = null; }}
    >
      <span data-rest aria-hidden="true" />
      <div className="act-hold">
        <div className="cut"><div className={`act-stage ${className}`}>{children}</div></div>
        <CutLight cut={cut} />
      </div>
    </Tag>
  );
}
