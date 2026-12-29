"use client";
import { useSyncExternalStore } from "react";
import { setSound } from "@/lib/sound";

let on = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function useSound() {
  const enabled = useSyncExternalStore(subscribe, () => on, () => false);
  const toggle = () => {
    on = !on;
    void setSound(on);
    listeners.forEach((l) => l());
  };
  return { enabled, toggle };
}
