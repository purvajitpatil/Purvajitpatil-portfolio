"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { PHONE } from "@/data/media";
import { onBoot } from "@/lib/boot";
import { motion } from "@/lib/gsap";

/* One switch pauses every film on the page. The visitor's own choice lasts as long as the tab and counts more than that of the page. */
const CHOICE = "films";
const choice = () => { try { return sessionStorage.getItem(CHOICE); } catch { return null; } };

/* Only some browsers tell about the line: its kind, its speed in megabits per second, and the data saver. */
type Device = Navigator & { connection?: { effectiveType?: string; downlink?: number; saveData?: boolean }; deviceMemory?: number };
const line = () => { const { effectiveType: kind = "4g", downlink: speed = 10, saveData = false } = (navigator as Device).connection ?? {}; return { kind, speed, saveData }; };
/* On a thin line a film stops again and again, on a metered one it costs money. Then the stills come first. */
const thin = () => { const { kind, speed, saveData } = line(); return saveData || kind.includes("2g") || speed < 1; };

let paused = typeof window !== "undefined" && (choice() === "off" || (choice() !== "on" && thin()));
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const read = () => paused;
const pause = (on: boolean) => { paused = on; listeners.forEach((l) => l()); };

export function useFilmsPaused() {
  const value = useSyncExternalStore(subscribe, read, () => false);
  return {
    paused: value,
    toggle: () => {
      try { sessionStorage.setItem(CHOICE, paused ? "on" : "off"); } catch { /* The choice then lasts until the next page load. */ }
      pause(!paused);
    },
  };
}

/** For machines that would need their whole processor for the films. They show the stills until the visitor presses play. */
export const spareMachine = () => { if (!paused && choice() !== "on") pause(true); };

/* A browser that has not loaded anything yet guesses the speed of the line, at 1.3 or more. So only a lower figure means a slow line, and after that the films tell. */
let quick = true;
/** Seconds that a film on the screen may wait for its data. Then the lighter files take over. */
const PATIENCE = 3;

/**
 * Which file suits this screen. The camera moves into the picture, so a large screen gets 4K even when it has fewer pixels.
 * Phones, slow lines and small machines get the lighter file.
 */
export function wantsUhd() {
  const { kind, speed } = line();
  return quick && matchMedia("(min-width: 1024px)").matches && kind === "4g" && speed > 1.2 && ((navigator as Device).deviceMemory ?? 8) >= 4;
}

/** A scene tells its films whether it can be seen: one that has not opened yet, or lies under another, is on screen for the browser. An ordinary section has nothing to tell, which is null. */
export function setLive(stage: HTMLElement, on: boolean | null | undefined) {
  /* A trigger that has never been reached has no state yet, which means the same as "off". */
  const live = on === null ? undefined : String(Boolean(on));
  if (stage.dataset.live === live) return;
  if (live) stage.dataset.live = live; else delete stage.dataset.live;
  stage.dispatchEvent(new Event("live"));
}

/** The film of another scene, while it plays. */
export function running(name?: string) {
  const film = name && document.querySelector<HTMLVideoElement>(`video[data-film="${name}"]`);
  return film && !film.paused && film.readyState > 2 ? film : undefined;
}
/** By how many seconds a film is behind another one of the same length. Both are loops, so the shorter way counts. */
export function behind(film: HTMLVideoElement, other: HTMLVideoElement) {
  const gap = other.currentTime - film.currentTime;
  return Math.abs(gap) > other.duration / 2 ? gap - Math.sign(gap) * other.duration : gap;
}

/**
 * Loads a muted film shortly before it is needed, plays it only while it can be seen and lets go of it when it is far away.
 * A film that does not loop rests on its last frame and starts again on the next visit.
 * With reduced motion or a failed download the still picture stays in place.
 * A film with a twin shows the same performance as another one. It starts at the moment where that one is.
 */
export function useFilm(ref: RefObject<HTMLVideoElement | null>, source: () => string, twin?: string) {
  const [playing, setPlaying] = useState(false);
  const pick = useRef(source);

  useEffect(() => {
    const v = ref.current;
    if (!v || !matchMedia(motion).matches) return;
    const stage = v.closest<HTMLElement>(".act-stage, .backdrop-stage");
    let near = false, onScreen = false, seen = false, timer = 0, steps = 0;
    const step = () => {
      const other = running(twin);
      if (other && steps++ < 2 && !(Math.abs(behind(v, other)) < 0.15)) v.currentTime = other.currentTime;
    };
    const load = () => { const file = pick.current(); if (v.getAttribute("src") !== file) { v.preload = "auto"; v.src = file; } };
    const update = () => {
      /* On a slow line, a film that still waits for a large file gets the lighter one. */
      if (near && !paused && (!v.src || (!quick && v.readyState < 3))) load();
      const now = onScreen && stage?.dataset.live !== "false";
      if (now && !seen) { if (v.ended) v.currentTime = 0; steps = 0; step(); }
      seen = now;
      if (now && !paused && v.src && !v.ended) v.play().catch(() => {}); else v.pause();
    };
    /* A browser may start a film again by itself, for example at the end of a loop. */
    const onPlay = (e: Event) => { if (!seen || paused) v.pause(); else if (e.type === "playing") { setPlaying(true); step(); } };
    v.addEventListener("play", onPlay);
    v.addEventListener("playing", onPlay);
    const onWait = (e: Event) => {
      clearTimeout(timer);
      if (e.type === "waiting" && quick) timer = window.setTimeout(() => { if (seen && !paused) { quick = false; listeners.forEach((l) => l()); } }, PATIENCE * 1000);
    };
    const waits = ["waiting", "playing", "pause", "emptied"];
    waits.forEach((type) => v.addEventListener(type, onWait));
    stage?.addEventListener("live", update);
    listeners.add(update);
    /* A phone that is turned needs the other cut of the film. */
    const upright = matchMedia(PHONE);
    const turn = () => { if (v.src) { load(); update(); } };
    upright.addEventListener("change", turn);
    const observers: IntersectionObserver[] = [];
    const watch = (rootMargin: string, run: (inside: boolean) => void) => {
      const io = new IntersectionObserver((entries) => run(Boolean(entries.at(-1)?.isIntersecting)), { rootMargin });
      io.observe(v);
      observers.push(io);
    };
    const off = onBoot(() => {
      watch("60% 0px", (inside) => { near = inside; update(); });
      watch("0px", (inside) => { onScreen = inside; update(); });
      watch("300% 0px", (inside) => { if (!inside && v.src) { v.removeAttribute("src"); v.load(); setPlaying(false); } });
    });
    return () => {
      off();
      clearTimeout(timer);
      listeners.delete(update);
      observers.forEach((io) => io.disconnect());
      upright.removeEventListener("change", turn);
      stage?.removeEventListener("live", update);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("playing", onPlay);
      waits.forEach((type) => v.removeEventListener(type, onWait));
    };
  }, [ref, twin]);

  return playing;
}
