import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const DEFAULT_TITLE = `${siteConfig.name} | Wedding Invitation Websites`;

export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${siteConfig.name}, wedding invitation websites`,
  type: "image/png",
};

/**
 * Canonical, Open Graph and Twitter tags for one indexable page.
 *
 * Next.js merges metadata shallowly: a page that sets `openGraph` or
 * `twitter` replaces the root layout's object instead of extending it, so
 * every field is repeated here. URLs are relative to metadataBase.
 */
export function pageMetadata({
  path,
  title,
  description = siteConfig.description,
}: {
  path: string;
  /** Page title before the " | Invitation Studio" suffix; omit for the home page. */
  title?: string;
  description?: string;
}): Metadata {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : DEFAULT_TITLE;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      alternateLocale: ["ar_EG"],
      url: path,
      siteName: siteConfig.name,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
