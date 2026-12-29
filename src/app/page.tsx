import { About } from "@/components/about/About";
import { Contact } from "@/components/contact/Contact";
import { Gallery } from "@/components/gallery/Gallery";
import { Hero } from "@/components/hero/Hero";
import { Boot } from "@/components/loader/Boot";
import { SectionRail } from "@/components/navigation/SectionRail";
import { Projects } from "@/components/projects/Projects";
import { Resume } from "@/components/resume/Resume";
import { Technologies } from "@/components/technologies/Technologies";
import { Tools } from "@/components/tools/Tools";

export default function Home() {
  return (
    <>
      <Boot />
      <SectionRail />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Projects />
        <Resume />
        <Gallery />
        <Technologies />
        <Tools />
        <Contact />
      </main>
    </>
  );
}
