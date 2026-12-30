"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { PHONE } from "@/data/media";
import { onBoot } from "@/lib/boot";
import { motion } from "@/lib/gsap";

/* What lasts as long as the tab: the visitor's own choice, and what the page has learned about the machine. */
const CHOICE = "films", SIZE = "film-size";
const recall = (key: string) => { try { return sessionStorage.getItem(key); } catch { return null; } };
const note = (key: string, value: string) => { try { sessionStorage.setItem(key, value); } catch { /* It then lasts until the next page load. */ } };
/* One switch pauses every film on the page. The visitor's own choice counts more than that of the page. */
const choice = () => recall(CHOICE);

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
    toggle: () => { note(CHOICE, paused ? "on" : "off"); pause(!paused); },
  };
}

/** For machines that would need their whole processor for the films. They show the stills until the visitor presses play. */
export const spareMachine = () => { if (!paused && choice() !== "on") pause(true); };

/**
 * A film comes in up to three sizes. "mid" is 2560 x 1440: sharp on an ordinary screen even when the camera moves in, and less than half the work of 4K.
 * "light" is 1920 x 1080, for slow lines and small machines. "uhd" is 4K, for computers that have shown with the first films that it costs them nothing.
 */
type Size = "light" | "mid" | "uhd";
let limit: Size = typeof window !== "undefined" && recall(SIZE) === "light" ? "light" : "mid";
/** The films have become smaller since the page was opened. After that they never grow again. */
let reduced = false;

/* A browser that has not loaded anything yet guesses the speed of the line, at 1.3 or more. So only a lower figure means a slow line, and after that the films tell. */
export function filmSize(): Size {
  const { kind, speed } = line();
  return matchMedia("(min-width: 1024px)").matches && kind === "4g" && speed > 1.2 && ((navigator as Device).deviceMemory ?? 8) > 4 ? limit : "light";
}

function reduce(size: Size) {
  reduced = true;
  limit = size;
  if (size === "light") note(SIZE, size);
  listeners.forEach((l) => l());
}
/** For machines that do not keep up: smaller films for the rest of the visit, and stills if that is not enough. */
export const slower = () => { if (filmSize() === "light") spareMachine(); else reduce(limit === "uhd" ? "mid" : "light"); };

/** Seconds that a film on the screen may wait for its data. Then the line is too slow for it. */
const PATIENCE = 3;
/** How many times faster than it plays the last film has arrived. */
let pace = 0;

/** 4K needs a screen that can show it, a strong machine whose graphics card decodes it without effort, and a line with room to spare. */
async function tryUhd() {
  const { deviceMemory = 8, hardwareConcurrency = 4, mediaCapabilities } = navigator as Device;
  if (limit !== "mid" || reduced || pace < 6 || innerWidth * devicePixelRatio < 2800 || deviceMemory < 8 || hardwareConcurrency < 8 || !mediaCapabilities) return;
  const able = await mediaCapabilities.decodingInfo({ type: "file", video: { contentType: 'video/mp4; codecs="avc1.640033"', width: 3840, height: 2160, bitrate: 13e6, framerate: 30 } }).catch(() => null);
  if (able?.smooth && able.powerEfficient && limit === "mid" && !reduced) limit = "uhd";
}

/** Looks at a film once a second while it plays. When one picture in five comes too late to be seen, the machine has too much to do. */
function watch(film: HTMLVideoElement) {
  let last: VideoPlaybackQuality | undefined, strikes = 0;
  const timer = setInterval(() => {
    /* A picture that nobody can see also counts as late. */
    if (document.hidden || getComputedStyle(film).opacity !== "1" || document.querySelector("dialog[open]")) { last = undefined; return; }
    const now = film.getVideoPlaybackQuality();
    last ??= now;
    const all = now.totalVideoFrames - last.totalVideoFrames;
    if (all < 48) return;
    const late = (now.droppedVideoFrames - last.droppedVideoFrames) / all;
    last = now;
    strikes = late > 0.2 ? strikes + 1 : 0;
    if (strikes === 2 && filmSize() !== "light") { strikes = 0; slower(); }
    if (late < 0.03) void tryUhd();
  }, 1000);
  return () => clearInterval(timer);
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
    let near = false, onScreen = false, seen = false, timer = 0, steps = 0, asked = 0, stopWatching = () => {};
    const step = () => {
      const other = running(twin);
      if (other && steps++ < 2 && !(Math.abs(behind(v, other)) < 0.15)) v.currentTime = other.currentTime;
    };
    const load = () => { const file = pick.current(); if (v.getAttribute("src") !== file) { v.preload = "auto"; v.src = file; } };
    const update = () => {
      /* When the films have become smaller, one that is not on the screen or still waits for its data changes its file. */
      if (near && !paused && (!v.src || (reduced && (!seen || v.readyState < 3)))) load();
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
      if (e.type === "waiting" && filmSize() !== "light") timer = window.setTimeout(() => { if (seen && !paused) reduce("light"); }, PATIENCE * 1000);
      /* The film of a figure is never shown itself, only drawn. */
      stopWatching();
      if (e.type === "playing" && !v.dataset.front) stopWatching = watch(v);
    };
    const waits = ["waiting", "playing", "pause", "emptied"];
    waits.forEach((type) => v.addEventListener(type, onWait));
    const onData = (e: Event) => {
      if (e.type === "loadstart") { asked = performance.now(); return; }
      if (!asked || !v.buffered.length || v.buffered.end(v.buffered.length - 1) < v.duration - 0.2) return;
      /* A film that was still in the cache says nothing about the line. */
      const [file] = performance.getEntriesByName(v.currentSrc) as PerformanceResourceTiming[];
      if (!file || file.transferSize > 1e5) pace = (v.duration * 1000) / (performance.now() - asked);
      asked = 0;
    };
    const data = ["loadstart", "progress", "suspend"];
    data.forEach((type) => v.addEventListener(type, onData));
    stage?.addEventListener("live", update);
    listeners.add(update);
    /* A phone that is turned needs the other cut of the film. */
    const upright = matchMedia(PHONE);
    const turn = () => { if (v.src) { load(); update(); } };
    upright.addEventListener("change", turn);
    const observers: IntersectionObserver[] = [];
    const within = (rootMargin: string, run: (inside: boolean) => void) => {
      const io = new IntersectionObserver((entries) => run(Boolean(entries.at(-1)?.isIntersecting)), { rootMargin });
      io.observe(v);
      observers.push(io);
    };
    const off = onBoot(() => {
      within("100% 0px", (inside) => { near = inside; update(); });
      within("0px", (inside) => { onScreen = inside; update(); });
      within("300% 0px", (inside) => { if (!inside && v.src) { v.removeAttribute("src"); v.load(); setPlaying(false); } });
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
      data.forEach((type) => v.removeEventListener(type, onData));
      stopWatching();
    };
  }, [ref, twin]);

  return playing;
}
