import { About } from "@/components/about/About";
import { Contact } from "@/components/contact/Contact";
import { Footer } from "@/components/footer/Footer";
import { Gallery } from "@/components/gallery/Gallery";
import { Gate } from "@/components/hero/Gate";
import { Hero } from "@/components/hero/Hero";
import { Watch } from "@/components/effects/Watch";
import { Boot } from "@/components/loader/Boot";
import { Chapters } from "@/components/navigation/Chapters";
import { Projects } from "@/components/projects/Projects";
import { Resume } from "@/components/resume/Resume";
import { Technologies } from "@/components/technologies/Technologies";
import { Tools } from "@/components/tools/Tools";

export default function Home() {
  return (
    <>
      <Boot />
      <Chapters />
      <Watch />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Gate />
        <About />
        <Projects />
        <Resume />
        <Gallery />
        <Technologies />
        <Tools />
        <Contact />
      </main>
      <Footer cut="slit" />
    </>
  );
}
