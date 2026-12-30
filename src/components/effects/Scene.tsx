"use client";
import { getImageProps } from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { mediaSet, PHONE, scene, type Part, type SceneName } from "@/data/media";
import { behind, filmSize, lighter, running, setLive, spareMachine, useFilm } from "@/hooks/useFilm";
import { useMotion } from "@/hooks/useMotion";
import { origin } from "@/lib/camera";
import { cutout } from "@/lib/cutout";
import { film, gsap, motion, scrub, ScrollTrigger } from "@/lib/gsap";

const onPhone = () => matchMedia(PHONE).matches;
/** Which part of the picture stays when it is cropped, as shares. */
const crop = (name: SceneName) => { const { focus, phone } = scene(name); const [x, y] = focus.split(" ").map((v) => parseFloat(v) / 100); return { "--fx": x, "--fy": y, "--tall": phone && "50% 0" } as CSSProperties; };
/** Where the files of a figure lie in the whole picture, also as shares. */
const part = (name: SceneName, wide: Part, phone: Part) => {
  const shares = ([x, y, w, h]: Part, width: number, height: number, side: string) => ({ [`--${side}l`]: x / width, [`--${side}t`]: y / height, [`--${side}w`]: w / width, [`--${side}h`]: h / height });
  return { ...crop(name), ...shares(wide, 2560, 1440, "w"), ...shares(phone, 1080, 2160, "m") } as CSSProperties;
};

/** getImageProps is how next/image works with one picture for wide and another for tall screens. */
function Still({ name, alt, eager }: { name: SceneName; alt: string; eager?: boolean }) {
  const { still } = scene(name);
  const common = { alt, ...(eager ? { loading: "eager" as const, fetchPriority: "high" as const } : {}) };
  /* A 16:9 picture that covers a tall screen is wider than the screen. */
  const { props: { srcSet, sizes, ...img } } = getImageProps({ ...common, sizes: "(max-width: 640px) 60vh, max(100vw, 178vh)", src: still.wide, width: 3840, height: 2160 });
  const phone = still.phone && getImageProps({ ...common, sizes: "100vw", src: still.phone, width: 1080, height: 2160 }).props;
  return (
    <picture>
      {phone && <source media={PHONE} srcSet={phone.srcSet ?? phone.src} sizes="100vw" />}
      <img {...img} alt={alt} srcSet={srcSet} sizes={sizes} data-hero-poster={eager || undefined} style={crop(name)} className="scene-media" />
    </picture>
  );
}

/**
 * A still picture that turns into a muted loop when it comes on screen. Fills its positioned parent.
 * Phones held upright get their own cut where there is one. The size of the film depends on the screen, the machine and the line, see filmSize().
 */
export function Scene({ name, alt = "", eager = false }: { name: SceneName; alt?: string; eager?: boolean }) {
  const s = scene(name);
  return (
    <Box name={name} filled eager={eager}>
      <Still name={name} alt={alt} eager={eager} />
      {s.video && <Loop name={name} />}
    </Box>
  );
}

function Loop({ name }: { name: SceneName }) {
  const { loop, once, figure, twin } = scene(name);
  const video = useRef<HTMLVideoElement>(null);
  const playing = useFilm(video, () => { const file = loop.phone && onPhone() ? loop.phone : loop[filmSize()]; return mediaSet === "footage" ? lighter(file) : file; }, twin);
  /* The second shot of a performance starts nearly at the moment of the first, and closes what is left by speed. */
  useEffect(() => {
    const v = video.current;
    if (!twin || figure || !playing || !v) return;
    const timer = setInterval(() => {
      const other = running(twin), gap = other && !v.paused ? behind(v, other) : 0;
      const rate = 1 + Math.min(Math.max(Math.round(gap * 20) / 10, -0.5), 0.7);
      if (v.playbackRate !== rate) v.playbackRate = rate;
    }, 150);
    return () => clearInterval(timer);
  }, [twin, figure, playing]);
  /* A film with a figure in front waits until the figure moves too. */
  const seen = !playing ? "opacity-0" : figure ? "opacity-0 in-data-figure:opacity-100" : "opacity-100";
  return <video ref={video} data-film={name} muted loop={!once} playsInline preload="none" tabIndex={-1} aria-hidden="true" style={crop(name)} className={`scene-media transition-opacity duration-700 ${seen}`} />;
}

/**
 * The figure of a scene once more, in front of the type. First as a still with a transparent ground. When the films play,
 * it is cut out of a second film that is white around it. Both are only as large as the figure, a twentieth of the whole picture.
 * The scene carries data-figure from then on: "film", or "none" where it cannot be drawn. There the type simply stands in front of the figure.
 */
export function Front({ name, eager }: { name: SceneName; eager?: boolean }) {
  const s = scene(name);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pen = useRef<ReturnType<typeof cutout>>(undefined);
  const playing = useFilm(video, () => (onPhone() ? s.cutout.loopPhone : s.cutout.loop), s.twin);

  /* Where the figure cannot be drawn, or only slowly, the stills come first. */
  const prepare = () => {
    pen.current ??= canvas.current && "requestVideoFrameCallback" in HTMLVideoElement.prototype ? cutout(canvas.current) : undefined;
    if (!pen.current || pen.current.slow) spareMachine();
    return pen.current?.draw;
  };
  /* The first scene has to know before its films are loaded. */
  useEffect(() => { if (eager && matchMedia(motion).matches) prepare(); }, [eager]);

  useEffect(() => {
    const v = video.current;
    const stage = v?.closest<HTMLElement>(".act-stage");
    if (!playing || !v || !stage) return;
    const draw = prepare();
    if (!draw) {
      const show = () => { if (!v.paused) stage.dataset.figure = "none"; };
      show();
      v.addEventListener("playing", show);
      return () => { v.removeEventListener("playing", show); delete stage.dataset.figure; };
    }
    /* Both films must show the same moment, or the figure gets a double edge. They are equally long. */
    const main = stage.querySelector<HTMLVideoElement>("video:not([data-front])");
    const late = () => (main ? behind(v, main) : 0);
    const speed = (film: HTMLVideoElement, rate: number) => { if (film.playbackRate !== rate) film.playbackRate = rate; };
    /* A small gap closes by speed. When it is large, the film that is ahead stands still: a jump costs a slow machine more time than it saves. */
    const timer = main ? setInterval(() => {
      if (v.paused || main.paused) return;
      const gap = late(), far = Math.abs(gap) > 0.25;
      speed(main, far && gap > 0 ? 0 : 1);
      speed(v, !far ? 1 + Math.round(gap * 20) / 10 : gap < 0 ? 0 : 1);
    }, 200) : undefined;
    let request = 0, frames = 0, spent = 0;
    const next = () => { request = v.requestVideoFrameCallback(frame); };
    const frame = () => {
      const start = performance.now();
      draw(v);
      /* Both layers change from still to film together. */
      if (stage.dataset.figure !== "film" && (!main || (main.readyState > 2 && !main.paused && Math.abs(late()) < 0.12))) stage.dataset.figure = "film";
      /* The first drawing also prepares the card, so it does not count. */
      if (frames) spent += performance.now() - start;
      if (++frames === 6 && spent / 5 > 12) { spareMachine(); if (v.paused) delete stage.dataset.figure; }
      next();
    };
    next();
    /* A film can get another file: a phone is turned, or the line is slow. Until that one plays, the stills are there. */
    const again = () => { delete stage.dataset.figure; };
    const films = main ? [main, v] : [v];
    films.forEach((film) => film.addEventListener("emptied", again));
    return () => { v.cancelVideoFrameCallback(request); clearInterval(timer); films.forEach((film) => { speed(film, 1); film.removeEventListener("emptied", again); }); delete stage.dataset.figure; };
  }, [playing]);

  if (!s.figure) return null;
  const { wide, phone } = s.figure;
  const still = (src: string, [, , width, height]: Part) => getImageProps({ alt: "", src, width, height, unoptimized: true, ...(eager ? { loading: "eager" } : {}) }).props;
  const img = { ...still(s.cutout.still, wide), style: undefined };
  return (
    <Box name={name} className="@container-size">
      <div className="scene-part" style={part(name, wide, phone)}>
        <picture>
          <source media={PHONE} srcSet={still(s.cutout.stillPhone, phone).src} />
          <img {...img} alt="" className="in-data-figure:opacity-0" />
        </picture>
        <video ref={video} data-front muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" className="opacity-0" />
        <canvas ref={canvas} className="opacity-0 in-data-[figure=film]:opacity-100" />
      </div>
    </Box>
  );
}

/** Places a picture whose frame is wider than its shot. Until it has arrived, the box has its colours: all three on the first screen, otherwise one, which costs nothing to enlarge. */
function Box({ name, filled, eager, className = "", children }: { name: SceneName; filled?: boolean; eager?: boolean; className?: string; children: ReactNode }) {
  const { box = { size: 1, x: 0, y: 0 }, tone } = scene(name);
  const style = { "--s": `${box.size * 100}%`, "--l": `${box.x * 100}%`, "--t": `${box.y * 100}%`, background: filled && (eager ? `linear-gradient(${tone.join()})` : tone[1]) };
  return <div className={`scene-box ${className}`} style={style as CSSProperties}>{children}</div>;
}

/** The camera: everything inside moves together. */
export const Camera = ({ children }: { children: ReactNode }) => <div data-cam aria-hidden="true" className="pointer-events-none absolute inset-0 will-change-transform">{children}</div>;

/** The first shot of a project page. It settles when the page opens, and moves in as the page scrolls over it. */
export function OpeningShot({ name }: { name: SceneName }) {
  const root = useRef<HTMLDivElement>(null);
  useMotion(root, (mm, el) => {
    mm.add(motion, () => {
      const at = () => origin(name, el);
      gsap.from("[data-lens]", { scale: 1.3, transformOrigin: at, duration: 2.8 });
      gsap.to("[data-cam]", { scale: 1.6, transformOrigin: at, ease: "none", scrollTrigger: { trigger: el, start: 0, end: () => innerHeight * 1.1, scrub: scrub(), invalidateOnRefresh: true } });
    });
    /* The page covers the first shot after one screen. */
    mm.add(film, () => {
      const live = ScrollTrigger.create({ trigger: el, start: -1, end: () => innerHeight * 1.05, onToggle: (self) => setLive(el, self.isActive) });
      setLive(el, live.isActive);
      return () => setLive(el, null);
    });
  });
  return <div ref={root} className="backdrop-stage overflow-clip"><Camera><div data-lens className="absolute inset-0"><Scene name={name} eager /></div></Camera></div>;
}
