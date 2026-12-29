"use client";
import Image from "next/image";
import { useRef } from "react";
import { scene, type SceneName } from "@/data/media";
import { useFilm } from "@/hooks/useFilm";

/** A still picture that turns into a muted loop when it comes on screen. Fills its positioned parent. */
export function Scene({ name, alt = "", sizes = "100vw" }: { name: SceneName; alt?: string; sizes?: string }) {
  const s = scene(name);
  return (
    <>
      <Image src={s.poster} alt={alt} fill sizes={sizes} className="object-cover" style={{ objectPosition: s.focus }} />
      {s.video && <Film src={s.film} focus={s.focus} />}
    </>
  );
}

function Film({ src, focus }: { src: string; focus: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const playing = useFilm(video, () => src);
  return <video ref={video} muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" style={{ objectPosition: focus }} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"}`} />;
}
