import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ReadAlong, Rise, Aperture, SplitHeading } from "@/components/effects/Motion";
import { TransitionLink } from "@/components/effects/PageTransition";
import { Scene } from "@/components/effects/Scene";
import { StatusTag } from "@/components/projects/StatusTag";
import type { SceneName } from "@/data/media";
import { getProject, projects, type Shot } from "@/data/projects";

type Props = { params: Promise<{ slug: string }> };

/** Projects that open inside their own scene. */
const scenes: Record<string, SceneName | undefined> = { weathergpt: "weather", tervi: "finance" };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const url = `/projects/${p.slug}`;
  const images = [{ url: p.cover.src, width: p.cover.width, height: p.cover.height, alt: p.cover.alt }];
  return {
    title: p.title, description: p.description, alternates: { canonical: url },
    openGraph: { type: "article", url, title: p.title, description: p.description, images },
    twitter: { card: "summary_large_image", title: p.title, description: p.description, images },
  };
}

function Figure({ shot, className = "", sizes }: { shot: Shot; className?: string; sizes: string }) {
  return (
    <figure className={className}>
      <Aperture drift={0} className="frame"><Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} quality={82} className="h-auto w-full" /></Aperture>
      <figcaption className="mt-4 text-sm text-mute">{shot.caption}</figcaption>
    </figure>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length]!;
  const wide = p.shots.filter((s) => s.width > s.height);
  const phones = p.shots.filter((s) => s.width <= s.height);
  const accent = p.accent === "cyan" ? "text-cyan" : "text-amber";

  return (
    <main id="main" tabIndex={-1} className="overflow-clip outline-none">
      <header className="relative">
        <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-[115svh] ${scenes[slug] ? "" : p.accent === "cyan" ? "bg-[radial-gradient(ellipse_at_75%_0%,rgb(108_141_166/0.4),transparent_62%)]" : "bg-[radial-gradient(ellipse_at_75%_0%,rgb(201_109_57/0.5),transparent_62%)]"}`}>
          {scenes[slug] && <Scene name={scenes[slug]} />}
          <div className="absolute inset-0 bg-[linear-gradient(rgb(8_9_11/0.7),rgb(8_9_11/0.5)_40%,#08090b)]" />
        </div>
        <div className="shell relative pt-32 lg:pt-40">
          <div className="flex items-center justify-between gap-6"><TransitionLink href="/#projects" className="wire inline-flex items-center gap-2 font-head font-medium"><ArrowLeft size={16} aria-hidden="true" />All projects</TransitionLink><StatusTag status={p.status} /></div>
          <div className="mt-12 flex items-end justify-between gap-8 lg:mt-20">
            <SplitHeading as="h1" className="font-head text-[clamp(2.7rem,11.5vw,13.5rem)] leading-[0.84] font-medium tracking-[-0.065em]">{p.title}</SplitHeading>
            <p aria-hidden="true" className="numeral text-[clamp(4rem,11vw,13rem)] text-ink/45 max-md:hidden">{String(projects.indexOf(p) + 1).padStart(2, "0")}</p>
          </div>
          <div className="mt-10 grid gap-x-12 gap-y-8 lg:mt-14 lg:grid-cols-12">
            <p className="font-head text-[clamp(1.6rem,2.8vw,3rem)] leading-[1.05] font-medium tracking-[-0.035em] text-balance lg:col-span-5">{p.tagline}</p>
            <div className="lg:col-span-6 lg:col-start-7">
              <p className="text-lg leading-relaxed">{p.description}</p>
              {p.statusNote && <p className="mt-4 leading-relaxed text-ink/85">{p.statusNote}</p>}
              <p className="mt-4 text-ink/85">{p.category}, {p.year}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                {p.live && <a href={p.live} target="_blank" rel="noreferrer" className="btn btn-solid">Open live site<ArrowUpRight size={16} aria-hidden="true" /></a>}
                <a href={p.repo} target="_blank" rel="noreferrer" className="btn btn-line">View source<ArrowUpRight size={16} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
          <figure className="mt-16 lg:mt-24">
            <Aperture drift={0} className="frame"><Image src={p.cover.src} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} sizes="100vw" quality={82} priority className="h-auto w-full" /></Aperture>
            <figcaption className="mt-4 text-sm text-mute">{p.cover.caption}</figcaption>
          </figure>
        </div>
      </header>

      <section aria-label="Problem and solution" className="shell grid gap-16 py-28 lg:grid-cols-2 lg:gap-24 lg:py-44">
        <div><h2 className="lead text-mute">The problem</h2><ReadAlong className="mt-6 font-head text-[clamp(1.35rem,2.1vw,2.2rem)] leading-[1.25] tracking-[-0.02em]">{p.problem}</ReadAlong></div>
        <div><h2 className={`lead ${accent}`}>The solution</h2><ReadAlong className="mt-6 font-head text-[clamp(1.35rem,2.1vw,2.2rem)] leading-[1.25] tracking-[-0.02em]">{p.solution}</ReadAlong></div>
      </section>

      <section aria-labelledby="features" className="border-t border-line bg-deep py-24 lg:py-32">
        <div className="shell">
          <SplitHeading id="features" className="text-[clamp(2.4rem,5vw,5.5rem)] leading-[0.92] font-medium tracking-[-0.05em]">Key features</SplitHeading>
          <Rise as="ul" className="mt-12 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {p.features.map((f) => <li key={f.title} className="border-t border-line py-7"><h3 className="text-xl font-medium">{f.title}</h3><p className="mt-2 leading-relaxed text-mute">{f.text}</p></li>)}
          </Rise>
        </div>
      </section>

      <section aria-labelledby="architecture" className="shell py-24 lg:py-36">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SplitHeading id="architecture" className="text-[clamp(2.4rem,5vw,5.5rem)] leading-[0.92] font-medium tracking-[-0.05em]">How it is built</SplitHeading>
            <p className="mt-6 leading-relaxed text-ink/85">{p.architectureNote}</p>
            <h3 className="mt-10 text-lg font-semibold">Technology</h3>
            <ul className="mt-4 flex flex-wrap gap-2">{p.stack.map((s) => <li key={s} className="rounded-full border border-line px-3.5 py-1.5 text-sm">{s}</li>)}</ul>
          </div>
          <Rise as="ol" className="lg:col-span-8">
            {p.architecture.map((a, i) => (
              <li key={a.layer}>
                {i > 0 && <ArrowDown aria-hidden="true" size={18} className={`mx-auto my-3 ${accent}`} />}
                <div className="grid gap-4 rounded-2xl border border-line bg-deep p-5 sm:grid-cols-[9rem_1fr] sm:items-center">
                  <h3 className="font-head font-semibold">{a.layer}</h3>
                  <ul className="flex flex-wrap gap-2">{a.parts.map((x) => <li key={x} className="rounded-full bg-surface px-3.5 py-2 text-sm">{x}</li>)}</ul>
                </div>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      {p.shots.length > 0 && (
        <section aria-labelledby="screens" className="shell pb-24 lg:pb-36">
          <SplitHeading id="screens" className="text-[clamp(2.4rem,5vw,5.5rem)] leading-[0.92] font-medium tracking-[-0.05em]">Screens</SplitHeading>
          <div className="mt-12 grid gap-x-8 gap-y-14 lg:grid-cols-2">
            {wide.map((s, i) => <Figure key={s.src} shot={s} className={i === 0 && wide.length % 2 ? "lg:col-span-2" : ""} sizes={i === 0 && wide.length % 2 ? "92vw" : "(min-width: 1024px) 46vw, 92vw"} />)}
          </div>
          {phones.length > 0 && <div className="mt-14 flex flex-wrap gap-8">{phones.map((s) => <Figure key={s.src} shot={s} className="w-full max-w-72" sizes="18rem" />)}</div>}
        </section>
      )}

      <section aria-labelledby="learned" className="border-t border-line py-24 lg:py-36">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SplitHeading id="learned" className="text-[clamp(2.4rem,5vw,5.5rem)] leading-[0.92] font-medium tracking-[-0.05em]">Challenges and learnings</SplitHeading>
            <Rise as="ul" className="mt-10">{p.challenges.map((c) => <li key={c.title} className="border-t border-line py-7"><h3 className="text-2xl font-medium tracking-tight">{c.title}</h3><p className="mt-3 max-w-2xl leading-relaxed text-ink/80">{c.text}</p></li>)}</Rise>
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:pt-3">
            <h2 className="text-lg font-semibold text-amber">Known limits</h2>
            <ul className="mt-5 space-y-4 text-ink/80">{p.limits.map((l) => <li key={l} className="border-l border-amber/50 pl-4">{l}</li>)}</ul>
          </div>
        </div>
      </section>

      <TransitionLink href={`/projects/${next.slug}`} data-cursor="view" className="group relative block overflow-hidden border-t border-line">
        <Image src={next.cover.src} alt="" width={next.cover.width} height={next.cover.height} sizes="100vw" className="absolute inset-0 h-full w-full object-cover object-top opacity-20 transition-[opacity,scale] duration-1000 group-hover:scale-105 group-hover:opacity-35" />
        <div className="shell relative py-24 lg:py-36">
          <p className="text-mute">Next project</p>
          <p className="mt-3 flex items-center justify-between gap-6 font-head text-[clamp(2.4rem,8vw,8rem)] leading-none font-medium tracking-[-0.06em]">{next.title}<ArrowRight aria-hidden="true" className="size-[0.7em] shrink-0 text-amber transition-transform duration-700 group-hover:translate-x-4" strokeWidth={1.25} /></p>
        </div>
      </TransitionLink>
    </main>
  );
}
