"use client";
import { Pause, Play } from "lucide-react";
import { useFilmsPaused } from "@/hooks/useFilm";

/** Stops or restarts all background films. Not needed, and hidden, when the visitor asked for reduced motion. */
export function FilmToggle({ className = "" }: { className?: string }) {
  const { paused, toggle } = useFilmsPaused();
  const Icon = paused ? Play : Pause;
  return (
    <button type="button" onClick={toggle} aria-label={paused ? "Play films" : "Pause films"} title={paused ? "Play films" : "Pause films"} className={`grid size-11 place-items-center rounded-full border border-ink/30 transition-colors hover:border-ink motion-reduce:hidden ${className}`}>
      <Icon size={14} aria-hidden="true" />
    </button>
  );
}
