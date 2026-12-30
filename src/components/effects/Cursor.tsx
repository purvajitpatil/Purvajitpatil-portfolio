"use client";
import { useEffect, useRef } from "react";
import { gsap, motionPointer } from "@/lib/gsap";

const TEXT: Record<string, string> = { view: "View", drag: "Drag", open: "Open" };

/**
 * A ring that follows the pointer and turns into a word where there is something to do: view, drag or open. Only with a mouse.
 * The pointer of the system stays, because nothing that a page draws can be as quick as that.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(motionPointer, () => {
      const el = root.current!, html = document.documentElement;
      const x = gsap.quickTo(el, "x", { duration: 0.28 }), y = gsap.quickTo(el, "y", { duration: 0.28 });
      gsap.set(el, { autoAlpha: 0 });
      let shown = false;
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!shown) {
          shown = true;
          gsap.set(el, { x: e.clientX, y: e.clientY });
          gsap.to(el, { autoAlpha: 1, duration: 0.3 });
        }
        x(e.clientX);
        y(e.clientY);
        const target = e.target as Element;
        const state = target.closest?.<HTMLElement>("[data-cursor]")?.dataset.cursor ?? (target.closest?.("a, button, summary, label") ? "link" : "default");
        if (el.dataset.state === state) return;
        el.dataset.state = state;
        /* The word stays while it fades. */
        if (TEXT[state] && word.current) word.current.textContent = TEXT[state];
      };
      const leave = () => { shown = false; gsap.to(el, { autoAlpha: 0, duration: 0.2 }); };
      window.addEventListener("pointermove", move, { passive: true });
      html.addEventListener("pointerleave", leave);
      return () => { window.removeEventListener("pointermove", move); html.removeEventListener("pointerleave", leave); };
    });
    return () => mm.revert();
  }, []);

  return <div ref={root} className="cursor" aria-hidden="true" data-state="default" style={{ visibility: "hidden" }}><i /><b ref={word} /></div>;
}
