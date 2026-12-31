import type { Metadata } from "next";
import { TransitionLink } from "@/components/effects/PageTransition";
import { evidence } from "@/data/evidence";
import { facts, profile, resume, socials } from "@/data/profile";
import { featured, others } from "@/data/projects";
import { shared } from "@/lib/site";
import { profileData } from "@/lib/structured";

const description = "Purvajit Patil in two minutes: four projects with their results, code and limits, the resume and the contact, without films or animation.";
const title = "Purvajit Patil: resume, projects and contact in short";
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: "/short" },
  openGraph: { ...shared, url: "/short", title, description, images: "/opengraph-image.jpg" },
};

const H2 = "border-t border-line pt-6 text-2xl font-medium tracking-[-0.03em]";
const outside = { target: "_blank", rel: "noreferrer" } as const;

/** Everything a recruiter looks for first, as plain text. No film, no animation, nothing to wait for. */
export default function Short() {
  const skills = resume.find((r) => r.skills)?.skills ?? [];
  const openSource = resume.find((r) => r.label === "Open source")?.entries ?? [];
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: profileData("/short", title) }} />
      <div className="mx-auto max-w-4xl px-5 pt-28 pb-24 lg:pt-36">
        <h1 className="text-[clamp(2.6rem,8vw,5rem)] leading-[0.95] font-medium tracking-[-0.05em]">{profile.shortName}</h1>
        <p className="lead mt-5 max-w-2xl">{profile.intro}</p>
        <p className="mt-3 text-ink/80">{profile.status}. {profile.location}.</p>
        <ul className="mt-8 flex flex-wrap gap-3">
          <li><a href={profile.resume} {...outside} className="btn btn-solid">Resume (PDF)</a></li>
          <li><a href={socials[0].href} {...outside} className="btn btn-line">GitHub</a></li>
          <li><a href={socials[1].href} {...outside} className="btn btn-line">LinkedIn</a></li>
          <li><a href={`mailto:${profile.email}`} className="btn btn-line">Email</a></li>
        </ul>
        <dl className="mt-10 grid gap-x-8 gap-y-2 sm:grid-cols-[7rem_1fr]">{facts.map((f) => <div key={f.label} className="contents"><dt className="text-mute">{f.label}</dt><dd className="max-sm:mb-2">{f.text}</dd></div>)}</dl>

        <h2 className={`mt-16 ${H2}`}>Four main projects</h2>
        <ol className="mt-2">
          {featured.map((p) => {
            const e = evidence[p.slug]!;
            const page = `/projects/${p.slug}`;
            return (
              <li key={p.slug} className="py-8 not-last:border-b not-last:border-line">
                <h3 className="text-3xl font-medium tracking-[-0.04em]"><TransitionLink href={page} className="hover:text-amber">{p.title}</TransitionLink></h3>
                <p className="mt-1 text-sm text-mute">{p.category}. {p.status}.</p>
                <p className="mt-4 leading-relaxed">{p.description}</p>
                <p className="mt-3 leading-relaxed"><span className="text-amber">Result: </span>{p.proof}</p>
                <p className="mt-3 leading-relaxed text-ink/80"><span className="text-amber">Limit: </span>{p.limits[0]}</p>
                <p className="mt-3 text-sm text-ink/70">{p.stack.join(", ")}</p>
                <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-2 font-head font-medium">
                  <li><TransitionLink href={page} className="wire">Case study<span className="sr-only"> of {p.title}</span></TransitionLink></li>
                  {p.live && <li><a href={p.live} {...outside} className="wire">Live site<span className="sr-only"> of {p.title}</span></a></li>}
                  <li><a href={p.repo} {...outside} className="wire">Code<span className="sr-only"> of {p.title}</span></a></li>
                  <li><a href={e.results.sources[0]!.href} {...outside} className="wire">{e.results.sources[0]!.label}<span className="sr-only"> of {p.title}</span></a></li>
                </ul>
              </li>
            );
          })}
        </ol>

        <h2 className={`mt-8 ${H2}`}>Open source</h2>
        {openSource.map((o) => (
          <div key={o.title} className="mt-4"><p className="leading-relaxed">{o.title}, {o.note}. {o.text}</p><p className="mt-2 flex flex-wrap gap-x-7 gap-y-2">{o.links?.map((l) => <a key={l.href} href={l.href} {...outside} className="wire">{l.label}</a>)}</p></div>
        ))}

        <h2 className={`mt-14 ${H2}`}>Skills</h2>
        <dl className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-[11rem_1fr]">{skills.map((s) => <div key={s.name} className="contents"><dt className="text-mute">{s.name}</dt><dd className="max-sm:mb-2">{s.text}</dd></div>)}</dl>

        <h2 className={`mt-14 ${H2}`}>Smaller projects</h2>
        <ul className="mt-4 space-y-2">{others.map((p) => <li key={p.slug}><TransitionLink href={`/projects/${p.slug}`} className="wire font-head font-medium">{p.title}</TransitionLink> <span className="text-ink/80">{p.tagline}</span></li>)}</ul>
        <p className="mt-16 border-t border-line pt-6 text-ink/80">This page has no films and no animation. <TransitionLink href="/" className="wire text-ink">The full version</TransitionLink> shows the same work as a film to scroll through.</p>
      </div>
    </main>
  );
}
