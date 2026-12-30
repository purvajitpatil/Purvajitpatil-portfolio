"use client";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { Act } from "@/components/effects/Act";
import { TransitionLink } from "@/components/effects/PageTransition";
import { Camera, Scene } from "@/components/effects/Scene";
import { PHONE, scene as media, type SceneName } from "@/data/media";
import { getProject } from "@/data/projects";
import { origin } from "@/lib/camera";
import type { Cut } from "@/lib/cut";
import { SplitText } from "@/lib/gsap";
import { StatusTag } from "./StatusTag";

type Props = {
  slug: string; number: string; scene: SceneName; cut: Cut;
  /** Side of the text on wide screens. */
  side?: "left" | "right";
  /** A second, tall screen in front of the first. */
  phone?: string;
};

/**
 * One project, one scene. First the place and the name, as large as the screen allows.
 * Then the name steps aside and the product comes up in front of the camera.
 */
export function Work({ slug, number, scene, cut, side = "left", phone }: Props) {
  const p = getProject(slug)!;
  const tall = phone ? p.shots.find((s) => s.src.includes(phone)) : undefined;
  const { iris, lift = [0, 0] } = media(scene);
  const left = side === "left";
  return (
    <Act
      as="article" label={p.title} score={scene} cut={cut} from={iris} hold={1.9} rest={0.72}
      play={(tl, stage, at) => {
        const title = stage.querySelector<HTMLElement>("[data-title]")!;
        const word = title.querySelector<HTMLElement>("[data-word]")!;
        const split = SplitText.create(word, { type: "chars", charsClass: "glyph", aria: "none" });
        /* The name starts in the middle of the screen, as wide as it can be, and shrinks into its place in the layout. */
        const place = () => {
          let x = 0, y = 0;
          for (let el: HTMLElement | null = title; el && el !== stage; el = el.offsetParent as HTMLElement | null) { x += el.offsetLeft; y += el.offsetTop; }
          const scale = Math.min((stage.offsetWidth * 0.86) / word.offsetWidth, (stage.offsetHeight * 0.5) / word.offsetHeight);
          return { scale, x: stage.offsetWidth / 2 - (word.offsetWidth * scale) / 2 - x, y: stage.offsetHeight * (0.5 - lift[matchMedia(PHONE).matches ? 1 : 0]) - (word.offsetHeight * scale) / 2 - y };
        };
        tl.fromTo("[data-cam]", { scale: 1.45, transformOrigin: () => origin(scene, stage) }, { scale: 1, duration: 1.5, ease: "power2.out" }, 0)
          .to("[data-cam]", { scale: 1.3, duration: at.end - 1.5, ease: "power1.in" }, 1.5)
          .from(split.chars, { yPercent: 110, opacity: 0, stagger: { each: 0.025, from: "center" }, duration: 0.35, ease: "power3.out" }, 0.4)
          .fromTo(title, { x: () => place().x, y: () => place().y, scale: () => place().scale, transformOrigin: "0% 0%", force3D: false }, { x: 0, y: 0, scale: 1, duration: 0.6, ease: "power2.inOut" }, 1.0)
          .from("[data-shade]", { opacity: 0, duration: 0.5 }, 1.1)
          .from("[data-screen]", { yPercent: 130, rotateX: 48, rotateY: left ? -26 : 26, scale: 0.8, transformPerspective: 1500, duration: 0.85, ease: "power2.out" }, 1.1)
          .from("[data-line]", { y: (i) => (i ? 50 : -24), opacity: 0, stagger: 0.07, duration: 0.3, ease: "power2.out" }, 1.4);
        if (tall) tl.from("[data-phone]", { yPercent: 170, rotate: left ? 16 : -16, duration: 0.8, ease: "power2.out" }, 1.4);
        /* Beside the text it may drift. Below the title there is less room. */
        tl.to("[data-screen]", { yPercent: matchMedia("(min-width: 64rem)").matches ? -7 : -2, duration: at.end - 2 }, 2);
        return () => split.revert();
      }}
    >
      <Camera><Scene name={scene} /></Camera>
      <div data-shade aria-hidden="true" className={`absolute inset-0 bg-[linear-gradient(to_top,rgb(7_8_10/0.94)_22%,rgb(7_8_10/0.62)_60%,rgb(7_8_10/0.55)_76%,rgb(7_8_10/0.18)_92%,rgb(7_8_10/0.5))] ${left ? "lg:bg-[linear-gradient(to_right,rgb(7_8_10/0.92)_22%,rgb(7_8_10/0.62)_42%,transparent_72%)]" : "lg:bg-[linear-gradient(to_left,rgb(7_8_10/0.92)_22%,rgb(7_8_10/0.62)_42%,transparent_72%)]"}`} />
      <div data-text className="shell relative grid min-h-svh content-center items-center gap-x-14 gap-y-5 pt-20 pb-8 lg:grid-cols-12 lg:pt-16">
        <div className={`contents lg:block ${left ? "lg:col-span-5" : "lg:order-2 lg:col-span-5"}`}>
          <div className="order-1">
            <div data-line className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm"><span aria-hidden="true" className="tabular-nums">{number}</span><span>{p.category}</span><StatusTag status={p.status} /></div>
            <h3 data-title className="relative z-10 mt-2 w-max max-w-full font-head text-[clamp(2.4rem,calc(var(--u)*4.7),5.4rem)] leading-[0.95] font-medium tracking-[-0.055em] lg:mt-4">
              <TransitionLink href={`/projects/${p.slug}`} aria-label={p.title} className="block"><span data-word className="block w-max max-w-[88vw]">{p.title}</span></TransitionLink>
            </h3>
          </div>
          <div className="order-3 lg:mt-7">
            <p data-line className="lead max-w-lg">{p.tagline}</p>
            <p data-line className="mt-3 max-w-lg border-l-2 border-amber pl-4 text-lg leading-snug max-sm:text-base lg:mt-4">{p.proof}</p>
            <p data-line className="mt-4 max-w-lg leading-relaxed text-ink/85 max-lg:hidden">{p.description}</p>
            <p data-line className="mt-4 max-w-lg text-sm leading-relaxed text-ink/70 max-sm:hidden">{p.stack.slice(0, 7).join(", ")}</p>
            <div data-line className="mt-5 flex flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-3 lg:mt-8">
              <TransitionLink href={`/projects/${p.slug}`} className="btn btn-solid max-sm:min-h-11 max-sm:px-5">View project<span className="sr-only"> {p.title}</span><ArrowRight size={16} className="right" aria-hidden="true" /></TransitionLink>
              {p.live && <a href={p.live} target="_blank" rel="noreferrer" className="wire inline-flex items-center gap-1 font-head font-medium">Live site<span className="sr-only"> of {p.title}</span><ArrowUpRight size={15} className="max-sm:hidden" aria-hidden="true" /></a>}
              <a href={p.repo} target="_blank" rel="noreferrer" className="wire inline-flex items-center gap-1 font-head font-medium">GitHub<span className="sr-only"> repository of {p.title}</span><ArrowUpRight size={15} className="max-sm:hidden" aria-hidden="true" /></a>
            </div>
          </div>
        </div>
        <div className={`relative order-2 lg:col-span-7 ${left ? "lg:-mr-[2vw]" : "lg:order-1 lg:-ml-[2vw]"}`}>
          <TransitionLink data-screen href={`/projects/${p.slug}`} data-cursor="view" tabIndex={-1} aria-hidden="true" className="group frame block">
            <Image src={p.cover.src} alt="" width={p.cover.width} height={p.cover.height} sizes="(min-width: 1024px) 62vw, 92vw" quality={82} className="aspect-16/10 w-full object-cover object-top transition-[scale] max-lg:max-h-[42svh] duration-1000 ease-out group-hover:scale-[1.03]" />
          </TransitionLink>
          {tall && (
            <div data-phone aria-hidden="true" className={`frame pointer-events-none absolute bottom-[3%] w-[19%] max-sm:hidden lg:-bottom-[7%] ${left ? "-left-[2%] max-lg:left-[3%]" : "-right-[2%] max-lg:right-[3%]"}`}>
              <Image src={tall.src} alt="" width={tall.width} height={tall.height} sizes="16vw" className="aspect-9/19 w-full object-cover object-top" />
            </div>
          )}
        </div>
      </div>
    </Act>
  );
}

/** The title card of the chapter: a city in the dust, and two words as large as its towers. */
export function Opener() {
  return (
    <Act
      as="article" label="Selected works" score="city" cut="slit" hold={0.9} rest={0.3}
      play={(tl, stage, at) => {
        const split = SplitText.create("#projects-title", { type: "chars", charsClass: "glyph" });
        tl.fromTo("[data-cam]", { scale: 1.5, transformOrigin: () => origin("city", stage) }, { scale: 1.1, duration: at.in + 0.3, ease: "power2.out" }, 0)
          .from(split.chars, { yPercent: 60, opacity: 0, stagger: 0.022, duration: 0.4, ease: "power3.out" }, 0.4)
          .from("[data-line]", { y: 40, opacity: 0, duration: 0.3 }, 0.8)
          .to("[data-cam]", { scale: 3.4, duration: at.end - at.in - 0.3, ease: "power2.in" }, at.in + 0.3)
          .to("[data-row='a']", { xPercent: -40, opacity: 0, duration: 0.8, ease: "power2.in" }, at.in + 0.45)
          .to("[data-row='b']", { xPercent: 40, opacity: 0, duration: 0.8, ease: "power2.in" }, at.in + 0.45)
          .to("[data-line]", { opacity: 0, duration: 0.3 }, at.in + 0.45);
        return () => split.revert();
      }}
    >
      <Camera><Scene name="city" /></Camera>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgb(20_6_0/0.7),transparent_55%)]" />
      <div data-text className="shell relative flex min-h-svh flex-col justify-end pt-28 pb-10 lg:pb-14">
        <h2 id="projects-title" className="font-head text-[clamp(4rem,calc(var(--u)*18.4),23rem)] leading-[0.8] font-medium tracking-[-0.07em] uppercase">
          <span data-row="a" className="block">Selected</span>{" "}<span data-row="b" className="block text-right">works.</span>
        </h2>
        <div data-line className="mt-8 grid gap-x-12 gap-y-2 lg:mt-12 lg:grid-cols-2"><p className="lead">A collection of ideas, experiments and digital products.</p><p className="text-ink/90 lg:text-right">Ten projects, all with public code. Three have a live site.</p></div>
      </div>
    </Act>
  );
}

