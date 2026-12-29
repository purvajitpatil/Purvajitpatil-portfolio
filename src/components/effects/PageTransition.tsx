"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { pauseScroll, scrollToTarget } from "@/lib/scroll";

const Go = createContext<(href: string) => void>(() => {});

/** Five strips close over the page, the route changes behind them, and they open again. */
export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const pending = useRef<{ hash: string } | null>(null);

  const open = useCallback(() => {
    const strips = curtain.current?.children;
    if (!strips) return;
    gsap.to(strips, {
      yPercent: -101, duration: 0.6, ease: "power3.inOut", stagger: 0.05,
      onComplete: () => {
        gsap.set(curtain.current, { visibility: "hidden" });
        gsap.set(strips, { clearProps: "transform" });
      },
    });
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
    gsap.set(curtain.current, { visibility: "visible" });
    gsap.fromTo(curtain.current!.children, { yPercent: 101, y: 0 }, {
      yPercent: 0, duration: 0.5, ease: "power3.inOut", stagger: 0.05,
      onComplete: () => router.push(href, { scroll: false }),
    });
  }, [router]);

  return (
    <Go.Provider value={go}>
      {children}
      <div ref={curtain} className="curtain" aria-hidden="true"><i /><i /><i /><i /><i /></div>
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
