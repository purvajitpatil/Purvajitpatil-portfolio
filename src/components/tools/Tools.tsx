import { Code, GitBranch, Terminal } from "lucide-react";
import { Backdrop } from "@/components/effects/Backdrop";
import { Rise, SplitHeading } from "@/components/effects/Motion";
import { tools } from "@/data/technologies";

const icons = { terminal: Terminal, branch: GitBranch, editor: Code };

export function Tools() {
  return (
    <section id="tools" data-score="cockpit" tabIndex={-1} aria-labelledby="tools-title" className="scenes outline-none">
      <Backdrop name="cockpit" tail={1.3} shade="bg-[linear-gradient(#08090b,rgb(8_9_11/0.42)_30%,rgb(8_9_11/0.35)_60%,#000)]">
        <div className="shell flex min-h-svh flex-col justify-between gap-16 py-28 lg:py-32">
          <SplitHeading id="tools-title" className="headline max-w-[9em] text-[clamp(2.7rem,8vw,9.5rem)]">Favorite development tools.</SplitHeading>
          <Rise as="ul" className="grid overflow-clip rounded-(--radius-frame) border border-ink/25 divide-ink/25 bg-void/55 backdrop-blur-xl max-md:divide-y md:grid-cols-3 md:divide-x">
            {tools.map((t) => {
              const Icon = icons[t.icon];
              return (
                <li key={t.name} className="group relative flex flex-col justify-between gap-10 overflow-hidden p-6 md:min-h-80 lg:p-9">
                  <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-[linear-gradient(to_top,#c96d39,rgb(201_109_57/0.12))] transition-transform duration-700 ease-out group-hover:scale-y-100" />
                  <div className="relative flex items-center justify-between"><Icon size={30} strokeWidth={1.25} aria-hidden="true" /><span className="text-sm">{t.role}</span></div>
                  <div className="relative">
                    <h3 className="text-[clamp(2.1rem,3.6vw,4rem)] leading-none font-medium tracking-[-0.05em]">{t.name}</h3>
                    <p className="mt-4 max-w-sm leading-relaxed text-ink/90 md:min-h-[8.2em] lg:min-h-[4.9em]">{t.text}</p>
                  </div>
                </li>
              );
            })}
          </Rise>
        </div>
      </Backdrop>
    </section>
  );
}
