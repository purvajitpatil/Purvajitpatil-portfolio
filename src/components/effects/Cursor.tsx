"use client";
import { useEffect, useRef } from "react";
import { gsap, motionPointer } from "@/lib/gsap";

const TEXT: Record<string, string> = { view: "View", drag: "Drag", open: "Open" };

/** Desktop only. States: default, link, project preview and dragging. */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(motionPointer, () => {
      const html = document.documentElement;
      const rx = gsap.quickTo(ring.current, "x", { duration: 0.45 });
      const ry = gsap.quickTo(ring.current, "y", { duration: 0.45 });
      gsap.set(root.current, { autoAlpha: 0 });
      let shown = false;
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!shown) {
          shown = true;
          html.classList.add("has-cursor");
          gsap.set(ring.current, { x: e.clientX, y: e.clientY });
          gsap.to(root.current, { autoAlpha: 1, duration: 0.3 });
        }
        gsap.set(dot.current, { x: e.clientX, y: e.clientY });
        rx(e.clientX);
        ry(e.clientY);
        const target = e.target as Element;
        const typed = target.closest?.<HTMLElement>("[data-cursor]")?.dataset.cursor;
        const state = typed ?? (target.closest?.("a, button, summary, label") ? "link" : "default");
        if (root.current && root.current.dataset.state !== state) {
          root.current.dataset.state = state;
          if (ring.current) ring.current.textContent = TEXT[state] ?? "";
        }
      };
      const leave = () => { shown = false; gsap.to(root.current, { autoAlpha: 0, duration: 0.2 }); };
      window.addEventListener("pointermove", move, { passive: true });
      html.addEventListener("pointerleave", leave);
      return () => {
        window.removeEventListener("pointermove", move);
        html.removeEventListener("pointerleave", leave);
        html.classList.remove("has-cursor");
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="cursor" aria-hidden="true" data-state="default" style={{ visibility: "hidden" }}>
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
