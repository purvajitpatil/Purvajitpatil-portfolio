"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { pauseScroll, scrollToTarget } from "@/lib/scroll";

const Go = createContext<(href: string) => void>(() => {});

/** The page closes into a slit of light, the route changes behind it, and the light opens on the next page. */
export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const pending = useRef<{ hash: string } | null>(null);

  const open = useCallback(() => {
    const el = curtain.current;
    if (!el) return;
    gsap.timeline({ onComplete: () => { gsap.set([el, el.firstElementChild], { clearProps: "all" }); } })
      .to(el.firstElementChild, { opacity: 0, duration: 0.3 }, 0.1)
      .to(el, { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 0.1);
  }, []);

  useEffect(() => {
    if (!pending.current) return;
    const { hash } = pending.current;
    pending.current = null;
    pauseScroll(false);
    requestAnimationFrame(() => {
      scrollToTarget(hash || 0, true);
      ScrollTrigger.refresh();
      document.getElementById("main")?.focus({ preventScroll: true });
      open();
    });
  }, [pathname, open]);

  const go = useCallback((href: string) => {
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname) {
      if (url.hash) history.replaceState(null, "", url.hash);
      scrollToTarget(url.hash || 0);
      if (url.hash) document.querySelector<HTMLElement>(url.hash)?.focus({ preventScroll: true });
      return;
    }
    if (pending.current) return;
    pending.current = { hash: url.hash };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href, { scroll: false });
      return;
    }
    pauseScroll(true);
    const el = curtain.current!;
    gsap.timeline({ onComplete: () => router.push(href, { scroll: false }) })
      .set(el, { visibility: "visible", opacity: 1 })
      .fromTo(el, { backgroundColor: "rgba(0,0,0,0)" }, { backgroundColor: "rgba(0,0,0,1)", duration: 0.45, ease: "power2.in" })
      .fromTo(el.firstElementChild, { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: "expo.inOut" }, 0.1);
  }, [router]);

  return (
    <Go.Provider value={go}>
      {children}
      <div ref={curtain} className="curtain" aria-hidden="true"><i /></div>
    </Go.Provider>
  );
}

/** An internal link that plays the transition. New tabs and modified clicks behave as usual. */
export function TransitionLink({ href, onClick, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const go = useContext(Go);
  return (
    <Link
      href={href}
      scroll={false}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(href);
      }}
    />
  );
}
