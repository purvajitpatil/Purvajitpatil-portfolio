import { Aperture, ReadAlong, Rise, SplitHeading } from "@/components/effects/Motion";
import { Scene } from "@/components/effects/Scene";
import { portraitCaption, scene } from "@/data/media";
import { about, profile, socials } from "@/data/profile";

export function About() {
  const portrait = scene("about");
  const tall = portrait.ratio === "4 / 5";
  return (
    <section id="about" tabIndex={-1} aria-labelledby="about-title" className="sheet -mt-(--radius-sheet) overflow-clip pt-20 pb-16 outline-none lg:pt-28 lg:pb-24">
      <div className="shell grid gap-x-12 lg:grid-cols-12">
        <figure className={tall ? "relative lg:col-span-5" : "relative lg:col-span-8 lg:-ml-[max(3.4vw,calc((100vw-110rem)/2+4rem))]"}>
          <Aperture className={`rounded-(--radius-frame) ${tall ? "" : "lg:rounded-l-none"}`}>
            <div style={{ aspectRatio: portrait.ratio }}><Scene name="about" alt="A figure seen from behind, facing a lit window in a dark room" sizes="(min-width: 1024px) 66vw, 92vw" /></div>
          </Aperture>
          <figcaption className="absolute top-4 right-4 z-10 rounded-full bg-void/60 px-3 py-1 text-xs text-ink/85 backdrop-blur">{portraitCaption}</figcaption>
        </figure>
        <div className={`max-lg:order-3 max-lg:mt-10 lg:self-end lg:pb-[max(6rem,7.5vw)] ${tall ? "lg:col-span-6 lg:col-start-7" : "lg:col-span-4"}`}>
          <p className="lead text-ink">{profile.intro}</p>
          <div className="mt-8 space-y-5">{about.map((p) => <ReadAlong key={p} className="leading-relaxed lg:text-lg">{p}</ReadAlong>)}</div>
          <Rise as="ul" className="mt-9 flex flex-wrap gap-x-7 gap-y-2">
            {socials.slice(0, 2).map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="wire font-head font-medium">{s.label}</a></li>)}
            <li><a href={`mailto:${profile.email}`} className="wire font-head font-medium">Email</a></li>
          </Rise>
        </div>
        <div className="relative z-10 max-lg:order-2 lg:col-span-12">
          <SplitHeading id="about-title" className="headline -mt-[0.42em] text-[clamp(2.9rem,7vw,8.5rem)] max-sm:max-w-[5.6em]">Beyond the code.</SplitHeading>
        </div>
      </div>
    </section>
  );
}
