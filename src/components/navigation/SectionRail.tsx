"use client";
import { TransitionLink } from "@/components/effects/PageTransition";
import { sections } from "@/data/navigation";
import { useActiveSection } from "@/hooks/useActiveSection";

/** Reading position on wide screens. The name of the current section stands beside its mark. */
export function SectionRail() {
  const active = useActiveSection();
  return (
    <nav aria-label="Sections" className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 min-[1500px]:block">
      <ul>
        {sections.map((s) => (
          <li key={s.id}>
            <TransitionLink href={`/#${s.id}`} aria-label={s.label} aria-current={active === s.id ? "location" : undefined} className="group flex w-6 justify-end py-1">
              <span className="block h-7 w-0.5 rounded-full bg-ink/30 transition-colors duration-500 group-hover:bg-ink group-aria-[current]:bg-amber" />
            </TransitionLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
