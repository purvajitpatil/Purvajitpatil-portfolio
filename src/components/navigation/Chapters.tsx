"use client";
import { useEffect, useRef } from "react";
import { TransitionLink } from "@/components/effects/PageTransition";
import { sections } from "@/data/navigation";
import { useActiveSection } from "@/hooks/useActiveSection";
import { takesScreen } from "@/lib/scroll";

/**
 * The bar of a film player, along the bottom edge. Each part is as long as its chapter and opens it.
 * With a mouse it grows and shows the names. On touch screens it only shows how far the film has run.
 */
export function Chapters() {
  const root = useRef<HTMLElement>(null);
  const active = useActiveSection();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const bars = [...el.querySelectorAll<HTMLElement>("[data-bar]")];
    let starts: number[] = [], end = 1;
    const shown = bars.map(() => "");
    const paint = () => {
      const y = scrollY;
      bars.forEach((bar, i) => {
        const from = starts[i]!, to = starts[i + 1] ?? end;
        const now = `scaleX(${Math.min(1, Math.max(0, (y - from) / Math.max(1, to - from))).toFixed(4)})`;
        if (shown[i] !== now) bar.style.transform = shown[i] = now;
      });
    };
    const measure = () => {
      end = document.documentElement.scrollHeight - innerHeight;
      starts = sections.map((s) => { const el = document.getElementById(s.id); return el ? takesScreen(el) : 0; });
      bars.forEach((bar, i) => { bar.closest("li")!.style.flexGrow = String(Math.max(1, (starts[i + 1] ?? end) - starts[i]!)); });
      paint();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", paint, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener("scroll", paint); };
  }, []);

  return (
    <nav ref={root} aria-label="Chapters" className="chapters">
      <ul className="flex items-end gap-1">
        {sections.map((s) => (
          <li key={s.id} className="basis-0">
            <TransitionLink href={`/#${s.id}`} aria-current={active === s.id ? "location" : undefined} className="block pt-3.5 focus-visible:outline-offset-[-2px]">
              <span className="chapter-name">{s.label}</span>
              <span className="chapter-track"><span data-bar className="block h-full origin-left scale-x-0 bg-amber" /></span>
            </TransitionLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
