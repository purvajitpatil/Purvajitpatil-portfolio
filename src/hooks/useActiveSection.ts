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
    let starts: number[] = [], frame = 0;
    const read = () => { frame = 0; setActive(all.findLast((_, i) => scrollY >= starts[i]! - 1)?.id ?? ""); };
    const measure = () => { starts = all.map(takesScreen); read(); };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { ro.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); };
  }, [pathname]);
  return active;
}
