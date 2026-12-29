import { Code, GitBranch, Terminal } from "lucide-react";
import { Rise, SplitHeading } from "@/components/effects/Motion";
import { tools } from "@/data/technologies";

const icons = { terminal: Terminal, branch: GitBranch, editor: Code };

export function Tools() {
  return (
    <section id="tools" tabIndex={-1} aria-labelledby="tools-title" className="relative z-10 bg-void pb-32 outline-none lg:pb-48">
      <div className="shell">
        <SplitHeading id="tools-title" className="font-head text-[clamp(2.4rem,5vw,5.5rem)] leading-[0.92] font-medium tracking-[-0.05em]">Favorite development tools.</SplitHeading>
        <Rise as="ul" className="mt-12 grid overflow-clip rounded-(--radius-frame) border border-line max-md:divide-y md:grid-cols-3 md:divide-x divide-line lg:mt-16">
          {tools.map((t) => {
            const Icon = icons[t.icon];
            return (
              <li key={t.name} className="group relative flex flex-col justify-between gap-14 overflow-hidden bg-deep p-7 md:min-h-96 lg:p-10">
                <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-[linear-gradient(to_top,#c96d39,rgb(201_109_57/0.12))] transition-transform duration-700 ease-out group-hover:scale-y-100" />
                <div className="relative flex items-center justify-between text-ink/85"><Icon size={30} strokeWidth={1.25} aria-hidden="true" /><span className="text-sm">{t.role}</span></div>
                <div className="relative">
                  <h3 className="text-[clamp(2.1rem,3.6vw,4rem)] leading-none font-medium tracking-[-0.05em]">{t.name}</h3>
                  <p className="mt-4 max-w-sm leading-relaxed text-ink/85">{t.text}</p>
                </div>
              </li>
            );
          })}
        </Rise>
      </div>
    </section>
  );
}
