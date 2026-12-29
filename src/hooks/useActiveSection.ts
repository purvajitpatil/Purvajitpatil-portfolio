"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Id of the section in the middle of the screen, or an empty string. */
export function useActiveSection() {
  const pathname = usePathname();
  const [active, setActive] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => setActive((now) => (e.isIntersecting ? e.target.id : now === e.target.id ? "" : now))),
      { rootMargin: "-49% 0px -50%" },
    );
    document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [pathname]);
  return active;
}
