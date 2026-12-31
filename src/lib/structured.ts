import { about, profile, socials } from "@/data/profile";
import type { Project } from "@/data/projects";
import { technologies } from "@/data/technologies";
import { siteUrl } from "@/lib/site";

/* What the pages say, once more in the form that search engines read (schema.org). Only facts that also stand on the page. */
const me = { "@id": `${siteUrl}/#person` }, site = { "@id": `${siteUrl}/#website` };

const person = {
  "@type": "Person", ...me,
  name: profile.shortName, alternateName: profile.name, url: siteUrl, email: `mailto:${profile.email}`,
  description: `${profile.intro} ${about[1]}`,
  address: { "@type": "PostalAddress", addressCountry: "IN" },
  affiliation: { "@type": "CollegeOrUniversity", name: "Bharati Vidyapeeth College of Engineering, Navi Mumbai" },
  knowsAbout: technologies.flatMap((group) => group.items.map((t) => t.name)).filter((name) => !name.includes("exploration")),
  sameAs: socials.map((s) => s.href),
};
const website = { "@type": "WebSite", ...site, url: siteUrl, name: profile.shortName, alternateName: [profile.name, new URL(siteUrl).host], inLanguage: "en", publisher: me };

const graph = (...items: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": items }).replace(/</g, "\\u003c");
const page = (path: string, name: string) => ({ "@id": `${siteUrl}${path}#page`, url: `${siteUrl}${path}`, name, isPartOf: site, inLanguage: "en" });

/** For the home page and the short version, which are about the person. */
export const profileData = (path: string, name: string) => graph(website, { "@type": "ProfilePage", ...page(path, name), mainEntity: me }, person);

export function projectData(p: Project) {
  const path = `/projects/${p.slug}`, address = `${siteUrl}${path}`;
  const step = (position: number, name: string, item: string) => ({ "@type": "ListItem", position, name, item });
  return graph(
    website, person,
    { "@type": "WebPage", ...page(path, pageTitle(p)), mainEntity: { "@id": `${address}#project` }, breadcrumb: { "@id": `${address}#path` } },
    { "@type": "BreadcrumbList", "@id": `${address}#path`, itemListElement: [step(1, profile.shortName, siteUrl), step(2, p.title, address)] },
    {
      "@type": "SoftwareSourceCode", "@id": `${address}#project`, name: p.title, headline: p.tagline, description: p.description, url: address,
      codeRepository: p.repo, keywords: p.stack.join(", "), image: `${siteUrl}${shareImage(p)}`, creator: me,
      ...(p.live && { targetProduct: { "@type": "WebApplication", name: p.title, url: p.live } }),
    },
  );
}

/** Says what a project is, in words that people search for. Its name alone tells them nothing. */
const kinds: Record<string, string> = {
  weathergpt: "a weather app with an AI assistant",
  tervi: "strategy backtesting and paper trading",
  "ue-trust": "5G device security with machine learning",
  "smart-resort-360": "a platform for hotel requests",
  "document-copilot": "AI search in company filings",
  "velora-ai": "AI document automation",
  rideup: "ride booking with live tracking",
  "pier-studio": "design checks for bridge piers",
  "tdc-matchmaker": "a dashboard with match scores",
  proresumebuilder: "a resume editor with live preview",
};
export const pageTitle = ({ slug, title, category }: Project) => `${title}, ${kinds[slug] ?? category}`;
/** Made by scripts/pictures.mjs as JPEG, because some messengers do not show WebP in a preview. */
export const shareImage = (p: Project) => `/share/${p.slug}.jpg`;
