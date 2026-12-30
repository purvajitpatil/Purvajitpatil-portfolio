"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** So many pictures are on their way at once. The films need the line too. */
const AT_ONCE = 4;
const failed = new WeakMap<HTMLImageElement, number>();

/** A second try after a moment. If that fails as well, the original in place of the smaller size. */
function again(img: HTMLImageElement) {
  const times = (failed.get(img) ?? 0) + 1;
  failed.set(img, times);
  if (times > 2) return;
  setTimeout(() => {
    if (times === 2) img.removeAttribute("srcset");
    const { src } = img;
    img.src = src;
  }, times * 800);
}

/**
 * Loads the pictures of a page before they are needed, from the top to the bottom. The browser alone asks for a picture only when its scene
 * is on the screen, and then the scene opens empty. With a data saver on, the browser's own way stays.
 */
export function Pictures() {
  const path = usePathname();
  useEffect(() => {
    let alive = true;
    const onError = (e: Event) => { if (e.target instanceof HTMLImageElement) again(e.target); };
    document.addEventListener("error", onError, true);
    /* Those that failed before this script ran */
    for (const img of document.images) if (img.complete && !img.naturalWidth && img.currentSrc) again(img);

    const load = (img: HTMLImageElement) => new Promise<void>((done) => {
      if (img.complete && img.naturalWidth) { done(); return; }
      img.addEventListener("load", () => done(), { once: true });
      img.addEventListener("error", () => done(), { once: true });
      img.fetchPriority = "low";
      img.loading = "eager";
    });
    const start = async () => {
      const { saveData } = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection ?? {};
      if (!alive || saveData) return;
      /* What this window never shows, such as the previews for a mouse on a phone, is left out. */
      const waiting = [...document.images].filter((img) => img.loading === "lazy" && img.getClientRects().length);
      const one = async () => { for (let img = waiting.shift(); img && alive; img = waiting.shift()) await load(img); };
      await Promise.all(Array.from({ length: AT_ONCE }, one));
    };
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    return () => { alive = false; document.removeEventListener("error", onError, true); window.removeEventListener("load", start); };
  }, [path]);
  return null;
}
