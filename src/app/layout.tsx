import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Cursor } from "@/components/effects/Cursor";
import { PageTransition } from "@/components/effects/PageTransition";
import { Pictures } from "@/components/effects/Pictures";
import { SmoothScroll } from "@/components/effects/SmoothScroll";
import { Navbar } from "@/components/navigation/Navbar";
import { profile } from "@/data/profile";
import { bootScript } from "@/lib/boot";
import { shared, siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

const title = "Purvajit Patil | Software Developer, AI and Web";
const description = "Portfolio of Purvajit Suresh Patil, IT engineering student and software developer in India. Projects such as WeatherGPT, with code, tests and results.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Purvajit Patil" },
  description,
  applicationName: "Purvajit Patil",
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  openGraph: { ...shared, url: "/", title, description },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
};

export const viewport: Viewport = { themeColor: "#08090b", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${grotesk.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript><style>{".boot,video{display:none}"}</style></noscript>
      </head>
      <body>
        <a href="#main" className="label fixed top-3 left-3 z-[80] -translate-y-20 bg-amber px-4 py-3 text-void focus:translate-y-0">Skip to content</a>
        <SmoothScroll />
        <PageTransition>
          <Navbar />
          {children}
          <Pictures />
        </PageTransition>
        <Cursor />
      </body>
    </html>
  );
}
