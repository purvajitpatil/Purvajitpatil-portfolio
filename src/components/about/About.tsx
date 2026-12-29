import Image from "next/image";
import { ReadAlong, Rise, Shutter, SplitHeading } from "@/components/effects/Motion";
import { about } from "@/data/profile";

export function About() {
  return (
    <section id="about" tabIndex={-1} aria-labelledby="about-title" className="shell py-28 outline-none lg:py-44">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <figure>
              <div className="finder">
                <Shutter from="bottom" className="relative aspect-4/5">
                  <Image src="/images/developer.webp" alt="Illustration of a developer seen from behind, working at two screens above a rainy city at night" width={1024} height={1280} sizes="(min-width: 1024px) 40vw, 92vw" className="h-full w-full object-cover" />
                </Shutter>
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden"><div className="scanlines absolute inset-0" /><div className="sweep" /></div>
              </div>
              <figcaption className="mt-6 text-sm text-mute">Illustration, not a photograph</figcaption>
            </figure>
          </div>
        </div>

        <div className="lg:col-span-7 lg:pt-10">
          <SplitHeading id="about-title" className="headline">Beyond<br />the code.</SplitHeading>
          <p className="lead mt-10 border-l-2 border-cyan pl-6 text-cyan">{about.lead}</p>
          <div className="mt-10 max-w-[38rem] space-y-6">
            {about.paragraphs.map((p) => <ReadAlong key={p} className="text-lg leading-relaxed lg:text-xl">{p}</ReadAlong>)}
          </div>

          <Rise as="dl" className="mt-14 grid gap-x-10 sm:grid-cols-2">
            {about.metadata.map((m) => (
              <div key={m.label} className="border-t border-line py-5">
                <dt className="label text-mute">{m.label}</dt>
                <dd className="mt-1 font-head text-2xl font-medium">{m.value}</dd>
              </div>
            ))}
          </Rise>

          <Rise className="mt-14 grid gap-10 sm:grid-cols-2">
            <div>
              <h3 className="font-head text-lg font-semibold text-amber">What I like to build</h3>
              <ul className="mt-4 space-y-2 text-ink/85">{about.interests.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
            <div>
              <h3 className="font-head text-lg font-semibold text-amber">What I am learning now</h3>
              <ul className="mt-4 space-y-2 text-ink/85">{about.learning.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          </Rise>
        </div>
      </div>
    </section>
  );
}
