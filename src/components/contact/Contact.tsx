import { Aperture, Rise, SplitHeading } from "@/components/effects/Motion";
import { Scene } from "@/components/effects/Scene";
import { profile, socials } from "@/data/profile";
import { ContactForm } from "./ContactForm";

export function Contact() {
  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="relative z-10 overflow-clip bg-void outline-none">
      <Aperture className="absolute! inset-0" drift={5}><div aria-hidden="true" className="h-full"><Scene name="contact" /></div></Aperture>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#08090b,rgb(8_9_11/0.3)_30%,rgb(8_9_11/0.55)_75%,#08090b)]" />
      <div className="shell relative grid min-h-svh items-end gap-14 py-28 lg:grid-cols-12 lg:py-40">
        <div className="lg:col-span-7">
          <SplitHeading id="contact-title" className="headline text-[clamp(2.1rem,9.8vw,5rem)] lg:text-[clamp(3rem,6.1vw,7.5rem)]">Let&rsquo;s build something extraordinary.</SplitHeading>
          <p className="lead mt-8 max-w-md">Have an idea worth exploring? Let&rsquo;s create something meaningful.</p>
          <Rise as="ul" className="mt-10 flex flex-wrap gap-x-8 gap-y-3 font-head text-lg font-medium">
            <li><a href={`mailto:${profile.email}`} className="wire text-amber">{profile.email}</a></li>
            {socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="wire">{s.label}</a></li>)}
          </Rise>
        </div>
        <div className="rounded-(--radius-sheet) border border-line bg-void/55 p-6 backdrop-blur-2xl sm:p-10 lg:col-span-5"><ContactForm /></div>
      </div>
    </section>
  );
}
