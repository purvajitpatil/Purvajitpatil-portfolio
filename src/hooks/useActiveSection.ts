"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { takesScreen } from "@/lib/scroll";

/** Id of the section that has the screen, or an empty string on pages without sections. */
export function useActiveSection() {
  const pathname = usePathname();
  const [active, setActive] = useState("");
  useEffect(() => {
    const all = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    let starts: number[] = [];
    /* The place is read once, at the start of a frame. Later in the frame the scenes have moved, and the question alone would make the browser lay out the page again. */
    const read = () => { const y = scrollY; setActive(all.findLast((_, i) => y >= starts[i]! - 1)?.id ?? ""); };
    const measure = () => { starts = all.map(takesScreen); read(); };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", read, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener("scroll", read); };
  }, [pathname]);
  return active;
}
