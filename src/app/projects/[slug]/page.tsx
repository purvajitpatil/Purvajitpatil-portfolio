import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Aperture, ReadAlong, Rise, SplitHeading, StandUp } from "@/components/effects/Motion";
import { TransitionLink } from "@/components/effects/PageTransition";
import { OpeningShot, Scene } from "@/components/effects/Scene";
import { Footer } from "@/components/footer/Footer";
import { Flow, Proof } from "@/components/projects/Evidence";
import { StatusTag } from "@/components/projects/StatusTag";
import { evidence } from "@/data/evidence";
import { getProject, projects, type Shot } from "@/data/projects";
import { shared } from "@/lib/site";
import { pageTitle, projectData, shareImage } from "@/lib/structured";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const url = `/projects/${p.slug}`;
  const title = pageTitle(p);
  const images = [{ url: shareImage(p), width: 1200, height: 630, alt: p.cover.alt }];
  /* The short descriptions leave room for the one of what it is for. */
  const description = p.description.length < 110 ? `${p.tagline} ${p.description}` : p.description;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { ...shared, type: "article", url, title, description, images },
  };
}

function Figure({ shot, className = "", sizes }: { shot: Shot; className?: string; sizes: string }) {
  return (
    <figure className={className}>
      <Aperture className="frame"><Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} className="h-auto w-full" /></Aperture>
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
  const proof = evidence[p.slug];
  const accent = p.accent === "cyan" ? "text-cyan" : "text-amber";

  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: projectData(p) }} />
    <main id="main" tabIndex={-1} className="overflow-clip outline-none">
      <header data-score={p.scene} className="relative flex min-h-svh flex-col justify-between gap-10 bg-black film:sticky film:top-0 max-sm:gap-6">
        <OpeningShot name={p.scene} />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(0_0_0/0.7),transparent_34%,transparent_40%,rgb(0_0_0/0.9))]" />
        <div className="shell relative pt-24 lg:pt-28">
          <TransitionLink href="/#projects" className="wire inline-flex items-center gap-2 font-head font-medium"><ArrowLeft size={16} aria-hidden="true" />All projects</TransitionLink>
        </div>
        <div className="shell relative pb-10 lg:pb-14">
          <p className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-1 lg:mb-6"><span>{p.category}, {p.year}</span><StatusTag status={p.status} /></p>
          <SplitHeading as="h1" className="font-head text-[clamp(2.7rem,11.5vw,13.5rem)] leading-[0.84] font-medium tracking-[-0.065em]">{p.title}</SplitHeading>
          <div className="mt-6 grid gap-x-12 gap-y-6 lg:mt-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <p className="max-w-[24em] font-head text-[clamp(1.4rem,2.2vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.03em] text-balance">{p.tagline}</p>
            <div className="flex flex-wrap gap-3">
              {p.live && <a href={p.live} target="_blank" rel="noreferrer" className="btn btn-solid">Open live site<ArrowUpRight size={16} aria-hidden="true" /></a>}
              <a href={p.repo} target="_blank" rel="noreferrer" className="btn btn-line">View source<ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </header>

      <div className="sheet">
      <section aria-label="Overview" className="shell pt-20 lg:pt-32">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12">
          <p className="font-head text-[clamp(1.35rem,2.1vw,2.2rem)] leading-[1.25] tracking-[-0.02em] lg:col-span-8">{p.description}</p>
          {p.statusNote && <p className="leading-relaxed text-ink/85 lg:col-span-3 lg:col-start-10">{p.statusNote}</p>}
        </div>
        {proof && (
          <nav aria-label="On this page" className="mt-12 border-t border-line pt-5">
            <ul className="flex flex-wrap gap-x-8 gap-y-2 font-head font-medium">
              {[["Architecture", "architecture-part"], ["Results and method", "results"], ["Code", "code"], ["Tests and decisions", "tests"], ["Known limits", "limits"]].map(([label, id]) => <li key={id}><TransitionLink href={`/projects/${p.slug}#${id}`} className="wire">{label}</TransitionLink></li>)}
            </ul>
          </nav>
        )}
        <figure className="mt-16 lg:mt-24">
          <StandUp><div className="frame"><Image src={p.cover.src} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} sizes="100vw" className="h-auto w-full" /></div></StandUp>
          <figcaption className="mt-4 text-sm text-mute">{p.cover.caption}</figcaption>
        </figure>
      </section>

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

      <section id="architecture-part" tabIndex={-1} aria-labelledby="architecture" className="shell scroll-mt-8 py-24 outline-none lg:py-36">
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
        {proof && <Flow flow={proof.flow} />}
      </section>

      {proof && <Proof evidence={proof} />}

      {p.shots.length > 0 && (
        <section aria-labelledby="screens" className={`shell pb-24 lg:pb-36 ${proof ? "border-t border-line pt-24 lg:pt-32" : ""}`}>
          <SplitHeading id="screens" className="text-[clamp(2.4rem,5vw,5.5rem)] leading-[0.92] font-medium tracking-[-0.05em]">Screens</SplitHeading>
          {phones.length > 0 ? (
            /* Two rows of wide pictures are as high as one phone, so the phones stand next to them. The widths make both ends meet. */
            <div className={`mt-12 grid gap-x-8 gap-y-14 ${phones.length > 1 ? "lg:grid-cols-[1.4fr_1fr_1fr]" : "lg:grid-cols-[1.48fr_1.48fr_1fr]"}`}>
              {phones.map((s, i) => <Figure key={s.src} shot={s} className={`max-lg:order-1 max-lg:max-w-72 lg:row-span-2 lg:row-start-1 ${phones.length > 1 && i === 0 ? "lg:col-start-2" : "lg:col-start-3"}`} sizes="(min-width: 1024px) 27vw, 18rem" />)}
              {wide.map((s) => <Figure key={s.src} shot={s} className={phones.length > 1 ? "lg:col-start-1" : ""} sizes="(min-width: 1024px) 38vw, 92vw" />)}
            </div>
          ) : (
            <div className="mt-12 grid gap-x-8 gap-y-14 lg:grid-cols-2">
              {wide.map((s, i) => <Figure key={s.src} shot={s} className={i === 0 && wide.length % 2 ? "lg:col-span-2" : ""} sizes={i === 0 && wide.length % 2 ? "92vw" : "(min-width: 1024px) 46vw, 92vw"} />)}
            </div>
          )}
        </section>
      )}

      <section aria-labelledby="learned" className="border-t border-line py-24 lg:py-36">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SplitHeading id="learned" className="text-[clamp(2.4rem,5vw,5.5rem)] leading-[0.92] font-medium tracking-[-0.05em]">Challenges and learnings</SplitHeading>
            <Rise as="ul" className="mt-10">{p.challenges.map((c) => <li key={c.title} className="border-t border-line py-7"><h3 className="text-2xl font-medium tracking-tight">{c.title}</h3><p className="mt-3 max-w-2xl leading-relaxed text-ink/80">{c.text}</p></li>)}</Rise>
          </div>
          <div id="limits" tabIndex={-1} className="scroll-mt-28 outline-none lg:col-span-4 lg:col-start-9 lg:pt-3">
            <h2 className="text-lg font-semibold text-amber">Known limits</h2>
            <ul className="mt-5 space-y-4 text-ink/80">{p.limits.map((l) => <li key={l} className="border-l border-amber/50 pl-4">{l}</li>)}</ul>
          </div>
        </div>
      </section>

      <TransitionLink href={`/projects/${next.slug}`} data-cursor="view" className="group relative flex min-h-[80svh] flex-col justify-end overflow-hidden bg-black">
        <div aria-hidden="true" className="absolute inset-0 transition-[scale] duration-[1.6s] ease-out group-hover:scale-105"><Scene name={next.scene} /></div>
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#08090b,rgb(0_0_0/0.1)_35%,rgb(0_0_0/0.75))]" />
        <div className="shell relative pt-40 pb-12 lg:pb-16">
          <p className="lead">Next project</p>
          <p className="mt-2 flex items-center justify-between gap-6 font-head text-[clamp(2.4rem,10vw,12rem)] leading-[0.9] font-medium tracking-[-0.06em]">{next.title}<ArrowRight aria-hidden="true" className="size-[0.6em] shrink-0 transition-transform duration-700 group-hover:translate-x-4" strokeWidth={1.25} /></p>
        </div>
      </TransitionLink>
      </div>
    </main>
    <Footer />
    </>
  );
}
