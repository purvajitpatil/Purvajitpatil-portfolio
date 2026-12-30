"use client";
import { useSyncExternalStore } from "react";
import { setSound } from "@/lib/sound";

/* The score belongs to the visit, not to a component: it goes on when the page changes. */
let on = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const set = (value: boolean) => { on = value; void setSound(value); listeners.forEach((l) => l()); };

if (typeof document !== "undefined") {
  /* A tab in the background falls silent, and picks up again when it returns. */
  document.addEventListener("visibilitychange", () => { if (on) void setSound(!document.hidden); });
}

export function useSound() {
  return { on: useSyncExternalStore(subscribe, () => on, () => false), toggle: () => set(!on) };
}
