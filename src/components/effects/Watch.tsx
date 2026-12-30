"use client";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { onWatching, stop, watch, watching } from "@/lib/watch";

/** Lets the page run like a film. Part of the first scene. */
export const WatchButton = () => (
  <button type="button" onClick={watch} className="wire flex items-center gap-2 not-film:hidden">Watch it as a film<Play size={13} aria-hidden="true" /></button>
);

/** Pauses the film and goes on with it. It shows while the mouse moves, and after a stop until the visitor has scrolled on. */
export function Watch() {
  const state = useSyncExternalStore(onWatching, watching, () => "off" as const);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => () => stop("off"), []);
  useEffect(() => {
    if (state !== "running") return;
    let timer = 0;
    const wake = () => {
      button.current?.setAttribute("data-awake", "");
      clearTimeout(timer);
      timer = window.setTimeout(() => button.current?.removeAttribute("data-awake"), 1800);
    };
    wake();
    window.addEventListener("pointermove", wake, { passive: true });
    return () => { clearTimeout(timer); window.removeEventListener("pointermove", wake); };
  }, [state]);

  if (state === "off") return null;
  const running = state === "running";
  const Icon = running ? Pause : Play;
  return (
    <button ref={button} type="button" data-state={state} onClick={() => (running ? stop() : watch())} className="watch btn btn-solid min-h-11 px-5">
      {running ? "Pause" : "Continue the film"}<Icon size={14} aria-hidden="true" />
    </button>
  );
}
