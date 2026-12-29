import { About } from "@/components/about/About";
import { Beyond } from "@/components/beyond/Beyond";
import { Contact } from "@/components/contact/Contact";
import { Gallery } from "@/components/gallery/Gallery";
import { Hero } from "@/components/hero/Hero";
import { Boot } from "@/components/loader/Boot";
import { Projects } from "@/components/projects/Projects";
import { Skills } from "@/components/skills/Skills";
import { Timeline } from "@/components/timeline/Timeline";

export default function Home() {
  return (
    <>
      <Boot />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Projects />
        <Gallery />
        <Skills />
        <Timeline />
        <Beyond />
        <Contact />
      </main>
    </>
  );
}
