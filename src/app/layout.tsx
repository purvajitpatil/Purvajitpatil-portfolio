import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk, Syncopate } from "next/font/google";
import { Cursor } from "@/components/effects/Cursor";
import { PageTransition } from "@/components/effects/PageTransition";
import { SmoothScroll } from "@/components/effects/SmoothScroll";
import { Footer } from "@/components/footer/Footer";
import { Navbar } from "@/components/navigation/Navbar";
import { profile, socials } from "@/data/profile";
import { bootScript } from "@/lib/boot";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });
const cinema = Syncopate({ subsets: ["latin"], weight: "700", variable: "--font-cinema", display: "swap" });

const title = "Purvajit Patil | Software Developer and AI Enthusiast";
const description = "Portfolio of Purvajit Suresh Patil, an engineering student from India who builds web applications and intelligent systems: WeatherGPT, TERVI, UE-Trust and more.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Purvajit Patil" },
  description,
  applicationName: "Purvajit Patil",
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "Purvajit Patil", title, description, locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#07090d", colorScheme: "dark" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl,
  email: `mailto:${profile.email}`,
  description,
  address: { "@type": "PostalAddress", addressCountry: "IN" },
  affiliation: { "@type": "CollegeOrUniversity", name: "Bharati Vidyapeeth College of Engineering" },
  sameAs: socials.map((s) => s.href),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${grotesk.variable} ${mono.variable} ${cinema.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript><style>{".boot{display:none}"}</style></noscript>
      </head>
      <body>
        <a href="#main" className="label fixed top-3 left-3 z-[80] -translate-y-20 bg-amber px-4 py-3 text-void focus:translate-y-0">Skip to content</a>
        <SmoothScroll />
        <PageTransition>
          <Navbar />
          {children}
          <Footer />
        </PageTransition>
        <div className="grain" aria-hidden="true" />
        <Cursor />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
