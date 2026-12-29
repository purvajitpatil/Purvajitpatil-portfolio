"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { onBoot } from "@/lib/boot";
import { motion } from "@/lib/gsap";

/* One switch pauses every film on the page. */
let paused = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const read = () => paused;

export function useFilmsPaused() {
  const value = useSyncExternalStore(subscribe, read, () => false);
  return { paused: value, toggle: () => { paused = !paused; listeners.forEach((l) => l()); } };
}

/**
 * Loads a muted loop shortly before it is needed and plays it only while it is on screen.
 * With reduced motion, data saver or a failed download the still picture stays in place.
 */
export function useFilm(ref: RefObject<HTMLVideoElement | null>, source: () => string) {
  const [playing, setPlaying] = useState(false);
  const pick = useRef(source);

  useEffect(() => {
    const v = ref.current;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || saveData || !matchMedia(motion).matches) return;
    let onScreen = false;
    const update = () => { if (onScreen && !paused) v.play().catch(() => {}); else v.pause(); };
    const onPlay = () => setPlaying(true);
    v.addEventListener("playing", onPlay);
    listeners.add(update);
    let near: IntersectionObserver | undefined;
    let visible: IntersectionObserver | undefined;
    const off = onBoot(() => {
      near = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near?.disconnect();
        v.src = pick.current();
        update();
      }, { rootMargin: "60% 0px" });
      visible = new IntersectionObserver((entries) => { onScreen = Boolean(entries.at(-1)?.isIntersecting); if (v.src) update(); });
      near.observe(v);
      visible.observe(v);
    });
    return () => { off(); listeners.delete(update); near?.disconnect(); visible?.disconnect(); v.removeEventListener("playing", onPlay); };
  }, [ref]);

  return playing;
}
