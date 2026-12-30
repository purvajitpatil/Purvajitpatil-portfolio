import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl, priority: 1 }, { url: `${siteUrl}/short`, priority: 0.9 }, ...projects.map((p) => ({ url: `${siteUrl}/projects/${p.slug}`, priority: p.featured ? 0.8 : 0.6 }))];
}
