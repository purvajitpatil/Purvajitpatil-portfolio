import type { Metadata } from "next";
import { TransitionLink } from "@/components/effects/PageTransition";
import { OpeningShot } from "@/components/effects/Scene";
import { Footer } from "@/components/footer/Footer";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <main id="main" tabIndex={-1} className="relative min-h-svh bg-black outline-none">
        <OpeningShot name="contact" />
        <div className="shell relative flex min-h-svh flex-col justify-end gap-8 bg-linear-to-t from-black/85 to-transparent pb-16">
          <h1 className="headline">Signal<br />lost.</h1>
          <p className="lead max-w-md">There is no page at this address.</p>
          <TransitionLink href="/" className="btn btn-solid self-start">Return home</TransitionLink>
        </div>
      </main>
      <Footer />
    </>
  );
}
