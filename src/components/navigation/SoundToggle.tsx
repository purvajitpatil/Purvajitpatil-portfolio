"use client";
import { useSound } from "@/hooks/useSound";

/** Turns the score on and off. It is always off at the start of a visit. */
export function SoundToggle() {
  const { on, toggle } = useSound();
  return (
    <button type="button" onClick={toggle} aria-pressed={on} data-nav-item className="group flex min-h-11 items-center gap-2.5 font-head text-sm font-medium uppercase">
      <span aria-hidden="true" className="flex h-3.5 items-end gap-[3px]">
        {[0.45, 1, 0.65, 0.85].map((h, i) => <span key={h} className={`w-[2px] origin-bottom bg-current transition-[height] duration-500 ${on ? "eq bg-amber" : ""}`} style={{ height: on ? `${h * 100}%` : "3px", animationDelay: `${i * -0.37}s` }} />)}
      </span>
      <span>Sound<span className="max-sm:sr-only"> {on ? "on" : "off"}</span></span>
    </button>
  );
}
