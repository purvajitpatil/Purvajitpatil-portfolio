import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ReadAlong, Rise, Shutter, SplitHeading } from "@/components/effects/Motion";
import { TransitionLink } from "@/components/effects/PageTransition";
import { StatusTag } from "@/components/projects/StatusTag";
import { getProject, projects, type Shot } from "@/data/projects";

type Props = { params: Promise<{ slug: string }> };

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
      <Shutter from="bottom" className="bg-surface"><Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} quality={82} className="h-auto w-full" /></Shutter>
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
      <header className="shell relative pt-32 pb-12 lg:pt-44">
        <div aria-hidden="true" className={`absolute -top-40 right-0 h-[46rem] w-[60vw] max-lg:-right-1/2 max-lg:w-[160vw] ${p.accent === "cyan" ? "bg-[radial-gradient(closest-side,rgb(76_141_255/0.2),transparent)]" : "bg-[radial-gradient(closest-side,rgb(255_106_54/0.2),transparent)]"}`} />
        <div className="relative">
          <TransitionLink href="/#projects" className="label wire text-mute">All projects</TransitionLink>
          <SplitHeading as="h1" className="mt-8 font-head text-[clamp(2.7rem,11vw,11rem)] leading-[0.9] font-semibold tracking-[-0.05em]">{p.title}</SplitHeading>
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className={`font-head text-2xl leading-tight font-medium tracking-tight lg:text-4xl ${accent}`}>{p.tagline}</p>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/85">{p.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {p.live && <a href={p.live} target="_blank" rel="noreferrer" className="btn btn-solid">Open live site<ArrowUpRight size={16} aria-hidden="true" /></a>}
                <a href={p.repo} target="_blank" rel="noreferrer" className="btn btn-line">View source<ArrowUpRight size={16} aria-hidden="true" /></a>
              </div>
            </div>
            <dl className="space-y-5 lg:col-span-4 lg:col-start-9">
              <div><dt className="text-sm text-mute">Category</dt><dd className="mt-1">{p.category}</dd></div>
              <div><dt className="text-sm text-mute">Status</dt><dd className="mt-1"><StatusTag status={p.status} />{p.statusNote && <p className="mt-2 text-sm leading-relaxed text-ink/80">{p.statusNote}</p>}</dd></div>
            </dl>
          </div>
        </div>
      </header>

      <figure className="shell">
        <Shutter className="aspect-4/3 bg-surface sm:aspect-16/9"><Image src={p.cover.src} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} sizes="100vw" quality={82} priority className="h-full w-full object-cover object-top" /></Shutter>
        <figcaption className="mt-4 text-sm text-mute">{p.cover.caption}</figcaption>
      </figure>

      <section aria-label="Problem and solution" className="shell grid gap-16 py-28 lg:grid-cols-2 lg:gap-24 lg:py-40">
        <div><h2 className="text-3xl font-semibold tracking-tight text-mute lg:text-4xl">The problem</h2><ReadAlong className="mt-6 text-xl leading-relaxed lg:text-2xl">{p.problem}</ReadAlong></div>
        <div><h2 className={`text-3xl font-semibold tracking-tight lg:text-4xl ${accent}`}>The solution</h2><ReadAlong className="mt-6 text-xl leading-relaxed lg:text-2xl">{p.solution}</ReadAlong></div>
      </section>

      <section aria-labelledby="features" className="border-t border-line bg-deep py-24 lg:py-32">
        <div className="shell">
          <SplitHeading id="features" className="text-4xl font-semibold tracking-tight lg:text-6xl">Key features</SplitHeading>
          <Rise as="ul" className="mt-12 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {p.features.map((f) => <li key={f.title} className="border-t border-line py-7"><h3 className="text-xl font-semibold">{f.title}</h3><p className="mt-2 leading-relaxed text-mute">{f.text}</p></li>)}
          </Rise>
        </div>
      </section>

      <section aria-labelledby="architecture" className="shell py-24 lg:py-36">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SplitHeading id="architecture" className="text-4xl font-semibold tracking-tight lg:text-6xl">How it is built</SplitHeading>
            <p className="mt-6 leading-relaxed text-ink/85">{p.architectureNote}</p>
            <h3 className="mt-10 text-lg font-semibold">Technology</h3>
            <ul className="mt-4 flex flex-wrap gap-2">{p.stack.map((s) => <li key={s} className="border border-line bg-surface px-3 py-1.5 text-sm">{s}</li>)}</ul>
          </div>
          <Rise as="ol" className="lg:col-span-8">
            {p.architecture.map((a, i) => (
              <li key={a.layer}>
                {i > 0 && <ArrowDown aria-hidden="true" size={18} className={`mx-auto my-3 ${accent}`} />}
                <div className="grid gap-4 border border-line bg-deep p-5 sm:grid-cols-[9rem_1fr] sm:items-center">
                  <h3 className="font-head font-semibold">{a.layer}</h3>
                  <ul className="flex flex-wrap gap-2">{a.parts.map((x) => <li key={x} className="bg-surface px-3 py-2 text-sm">{x}</li>)}</ul>
                </div>
              </li>
            ))}
          </Rise>
        </div>
      </section>

      {p.shots.length > 0 && (
        <section aria-labelledby="screens" className="shell pb-24 lg:pb-36">
          <SplitHeading id="screens" className="text-4xl font-semibold tracking-tight lg:text-6xl">Screens</SplitHeading>
          <div className="mt-12 grid gap-x-8 gap-y-14 lg:grid-cols-2">
            {wide.map((s, i) => <Figure key={s.src} shot={s} className={i === 0 && wide.length % 2 ? "lg:col-span-2" : ""} sizes={i === 0 && wide.length % 2 ? "92vw" : "(min-width: 1024px) 46vw, 92vw"} />)}
          </div>
          {phones.length > 0 && <div className="mt-14 flex flex-wrap gap-8">{phones.map((s) => <Figure key={s.src} shot={s} className="w-full max-w-72" sizes="18rem" />)}</div>}
        </section>
      )}

      <section aria-labelledby="learned" className="border-t border-line py-24 lg:py-36">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SplitHeading id="learned" className="text-4xl font-semibold tracking-tight lg:text-6xl">Challenges and learnings</SplitHeading>
            <Rise as="ul" className="mt-10">{p.challenges.map((c) => <li key={c.title} className="border-t border-line py-7"><h3 className="text-2xl font-semibold tracking-tight">{c.title}</h3><p className="mt-3 max-w-2xl leading-relaxed text-ink/80">{c.text}</p></li>)}</Rise>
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
          <p className="mt-3 flex items-center justify-between gap-6 font-head text-[clamp(2.4rem,8vw,8rem)] leading-none font-semibold tracking-[-0.045em]">{next.title}<ArrowRight aria-hidden="true" className="size-[0.7em] shrink-0 text-amber transition-transform duration-700 group-hover:translate-x-4" strokeWidth={1.25} /></p>
        </div>
      </TransitionLink>
    </main>
  );
}
