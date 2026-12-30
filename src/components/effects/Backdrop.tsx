"use client";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { CutLight, soon } from "@/components/effects/Act";
import { Camera, Scene } from "@/components/effects/Scene";
import type { SceneName } from "@/data/media";
import { setLive } from "@/hooks/useFilm";
import { useMotion } from "@/hooks/useMotion";
import { origin } from "@/lib/camera";
import { CUT, openStage, type Cut } from "@/lib/cut";
import { film, gsap, motion, scrub, ScrollTrigger } from "@/lib/gsap";

type Props = {
  name: SceneName;
  /** Classes of the layer between the picture and the text. */
  shade: string;
  /** The cut into this place, when the scene before it is an Act or has a tail. */
  cut?: Cut; from?: string;
  /** Screens the place stays after the text, for the cut of the next scene. */
  tail?: number;
  children: ReactNode;
};

/** A place that stays while ordinary content of any length scrolls over it. The camera moves in slowly the whole time. */
export function Backdrop({ name, shade, cut, from = "50% 50%", tail = 0, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  useMotion(root, (mm, el) => {
    const hold = el.querySelector<HTMLElement>(".backdrop-hold")!;
    const stage = hold.querySelector<HTMLElement>(".backdrop-stage")!;
    mm.add(motion, () => {
      gsap.fromTo("[data-cam]", { scale: cut ? 1.3 : 1.02, transformOrigin: () => origin(name, stage) }, { scale: cut ? 1.02 : 1.35, ease: "none", scrollTrigger: { trigger: el, start: cut ? "top top" : "top bottom", end: "bottom top", scrub: scrub(), invalidateOnRefresh: true } });
    });
    mm.add(film, () => {
      const live = ScrollTrigger.create({ trigger: el, start: cut ? "top top" : "top bottom", end: tail ? "bottom bottom" : "bottom top", onToggle: (self) => setLive(stage, self.isActive) });
      setLive(stage, live.isActive);
      const far = soon(el, Boolean(cut));
      const leave = () => { setLive(stage, null); far(); };
      if (!cut) return leave;
      let opening: ReturnType<typeof openStage> | undefined = undefined;
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: () => `+=${innerHeight * CUT}`, scrub: scrub(), invalidateOnRefresh: true, onRefresh: () => opening?.draw() }, onUpdate: () => opening?.draw() });
      opening = openStage(tl, cut, from, stage, hold.querySelector<HTMLElement>(".cut-light"));
      tl.fromTo(".backdrop-text", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" }, CUT - 0.3);
      const now = tl.progress();
      tl.progress(1, true).progress(now, true);
      opening.draw();
      return () => { leave(); opening?.clear(); };
    });
  }, true);
  return (
    <div ref={root} data-cut={cut} data-pace={0.6} style={{ "--in": cut ? CUT : 0, "--tail": tail } as CSSProperties} className="backdrop">
      {cut && <span data-rest aria-hidden="true" />}
      <div aria-hidden="true" className="backdrop-hold">
        <div className="cut"><div className="backdrop-stage"><Camera><Scene name={name} /></Camera><div className={`absolute inset-0 ${shade}`} /></div></div>
        <CutLight cut={cut} />
      </div>
      <div className="backdrop-text">{children}</div>
    </div>
  );
}
