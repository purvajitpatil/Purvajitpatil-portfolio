import type { Metadata } from "next";
import { TransitionLink } from "@/components/effects/PageTransition";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="shell flex min-h-svh flex-col justify-center gap-8 outline-none">
      <h1 className="headline">Signal<br />lost.</h1>
      <p className="lead max-w-md text-mute">There is no page at this address.</p>
      <TransitionLink href="/" className="btn btn-solid self-start">Return home</TransitionLink>
    </main>
  );
}
