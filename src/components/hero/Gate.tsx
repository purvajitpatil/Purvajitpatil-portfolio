"use client";
import { Act } from "@/components/effects/Act";
import { Camera, Scene } from "@/components/effects/Scene";
import { scene } from "@/data/media";
import { profile } from "@/data/profile";
import { aimOf, origin, pullBack } from "@/lib/camera";
import { SplitText } from "@/lib/gsap";

const { aside } = scene("gate");

/** Second shot: the camera pulls back from the same figure, and the place around it turns out to be enormous. Then it goes on into the distance. */
export function Gate() {
  return (
    <Act
      label="Introduction" score="gate" cut="dissolve" hold={1.9} rest={0.42}
      play={(tl, stage, at) => {
        const box = () => ({ width: stage.offsetWidth, height: stage.offsetHeight });
        const cam = stage.querySelector("[data-cam]");
        const { from, start, length } = pullBack("gate");
        const split = SplitText.create("[data-gate-line]", { type: "lines,words", wordsClass: "glyph", mask: "lines", linesClass: "line", aria: "none" });
        tl.fromTo(cam, {
          scale: from, transformOrigin: () => origin("gate", stage),
          x: () => aimOf("hero", box()).x - aimOf("gate", box()).x,
          y: () => aimOf("hero", box()).y - aimOf("gate", box()).y,
        }, { scale: 1, x: 0, y: 0, duration: length, ease: "power2.inOut" }, start)
          .from(split.words, { yPercent: 120, stagger: 0.05, duration: 0.4, ease: "power3.out" }, 1.05)
          .to("[data-gate-copy]", { opacity: 0, y: -60, duration: 0.3 }, at.rest + 0.35)
          .to(cam, { scale: 11, duration: at.end - at.rest - 0.65, ease: "power2.in" }, at.rest + 0.35)
          .to("[data-gate-dark]", { opacity: 1, duration: 0.4 }, at.in + at.hold - 0.3);
        return () => split.revert();
      }}
    >
      <Camera><Scene name="gate" /></Camera>
      {aside && <div data-gate-copy aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgb(20_4_0/0.62),transparent_64%)]" />}
      <div data-gate-copy className={`shell absolute inset-x-0 bottom-[calc(9svh+var(--bar))] phone:bottom-[calc(7svh+var(--bar))] text-center ${aside ? "md:text-left" : ""}`}>
        <p data-gate-line className={`headline mx-auto max-w-[13ch] ${aside ? "md:mx-0" : ""} text-[clamp(2.7rem,calc(var(--u)*8.4),10rem)] text-balance`}>{profile.headline}</p>
      </div>
      <div data-gate-dark aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black opacity-0" />
    </Act>
  );
}
