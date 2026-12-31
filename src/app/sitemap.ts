import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** The day on which the texts last changed. Search engines stop trusting a date that moves without a change, so it is set by hand. */
const CHANGED = "2026-12-31";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, images: string[] = []) => ({ url: `${siteUrl}${path}`, lastModified: CHANGED, images: images.map((src) => `${siteUrl}${src}`) });
  return [page("", ["/opengraph-image.jpg"]), page("/short"), ...projects.map((p) => page(`/projects/${p.slug}`, [...new Set([p.cover, ...p.shots].map((s) => s.src))]))];
}
