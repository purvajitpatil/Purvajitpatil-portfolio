import { Backdrop } from "@/components/effects/Backdrop";
import { Rise, SplitHeading } from "@/components/effects/Motion";
import { profile, socials } from "@/data/profile";
import { ContactForm } from "./ContactForm";

export function Contact() {
  return (
    <section id="contact" data-score="contact" tabIndex={-1} aria-labelledby="contact-title" className="scenes outline-none">
      <Backdrop name="contact" cut="slit" tail={1.3} shade="bg-[linear-gradient(rgb(0_0_0/0.8),rgb(8_9_11/0.5)_25%,rgb(8_9_11/0.5)_70%,#000)] lg:bg-[linear-gradient(rgb(0_0_0/0.8),rgb(8_9_11/0.1)_30%,rgb(8_9_11/0.35)_70%,#000)]">
        <div className="shell grid min-h-svh items-end gap-14 py-28 lg:grid-cols-12 lg:py-36">
          <div className="lg:col-span-7">
            <SplitHeading id="contact-title" className="headline text-[clamp(2.1rem,9.8vw,5rem)] lg:text-[clamp(3rem,6.1vw,7.5rem)]">Let&rsquo;s build something extraordinary.</SplitHeading>
            <p className="lead mt-8 max-w-md">Have an idea worth exploring? Let&rsquo;s create something meaningful.</p>
            <Rise as="ul" className="mt-10 flex flex-wrap gap-x-8 gap-y-3 font-head text-lg font-medium">
              <li><a href={`mailto:${profile.email}`} className="wire">{profile.email}</a></li>
              {socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="wire">{s.label}</a></li>)}
            </Rise>
          </div>
          <div className="rounded-(--radius-sheet) border border-ink/20 bg-void/60 p-6 backdrop-blur-2xl sm:p-10 lg:col-span-5"><ContactForm /></div>
        </div>
      </Backdrop>
    </section>
  );
}
