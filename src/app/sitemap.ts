import { getSiteUrl } from "@/lib/site";
import type { MetadataRoute } from "next";

// Indexable pages only (template demos are noindex and stay out). Bump a date
// when that page's content really changes, not on every build or request.
const PAGES = [
  { path: "", lastModified: "2026-12-05", changeFrequency: "weekly", priority: 1 },
  { path: "/photos", lastModified: "2026-11-27", changeFrequency: "weekly", priority: 0.8 },
  { path: "/videos", lastModified: "2026-11-27", changeFrequency: "weekly", priority: 0.8 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  return PAGES.map(({ path, lastModified, changeFrequency, priority }) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(lastModified),
    changeFrequency,
    priority,
  }));
}
