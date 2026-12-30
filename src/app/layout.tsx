import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Cormorant_Garamond, Figtree, Great_Vibes } from "next/font/google";
import DeferredMetrics from "@/components/DeferredMetrics";
import DevtoolsGuard from "@/components/DevtoolsGuard";
import { LangProvider } from "@/components/i18n/LangProvider";
import MetaPixel from "@/components/MetaPixel";
import VisitTracker from "@/components/VisitTracker";
import { dirOf } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import { DEFAULT_TITLE, OG_IMAGE } from "@/lib/seo";
import { getSiteUrl, siteConfig } from "@/lib/site";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

// One weight, preloaded. Heavier cuts were extra files on the first load;
// the browser synthesizes medium and bold from this face.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

// Used under the hero (TrustStrip) and on a few templates. Do not preload it:
// a script face is large and must not sit ahead of the display face.
const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.name, url: siteUrl }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "wedding invitations",
  icons: {
    // Google only shows a favicon whose file is a square multiple of 48px.
    // The wordmark logo is not square, so it stays out of this list.
    icon: [
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  // No site-wide canonical: each indexable page sets its own (see pageMetadata),
  // so a page without one never points search engines at the home page.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ar_EG"],
    siteName: siteConfig.name,
    title: DEFAULT_TITLE,
    description: siteConfig.description,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: siteConfig.description,
    images: [OG_IMAGE.url],
  },
};

export const viewport: Viewport = {
  themeColor: "#f7f3ee",
  colorScheme: "light",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: siteConfig.name,
      alternateName: "استوديو الدعوات",
      url: siteUrl,
      email: siteConfig.email,
      sameAs: [siteConfig.instagramUrl, siteConfig.tiktokUrl],
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/icon-512.png`,
        width: 512,
        height: 512,
        caption: siteConfig.name,
      },
      image: `${siteUrl}/og.png`,
      description: siteConfig.description,
    },
    {
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/#service`,
      name: siteConfig.name,
      url: siteUrl,
      email: siteConfig.email,
      sameAs: [siteConfig.instagramUrl, siteConfig.tiktokUrl],
      image: `${siteUrl}/og.png`,
      logo: `${siteUrl}/icon-512.png`,
      description: siteConfig.description,
      provider: { "@id": `${siteUrl}/#organization` },
      availableLanguage: ["English", "Arabic"],
      serviceType: [
        "Wedding invitation websites",
        "Invitation photos",
        "Invitation videos",
        "Custom couple logos",
        "Bespoke invitation sites",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: siteConfig.name,
      alternateName: "استوديو الدعوات",
      url: siteUrl,
      description: siteConfig.description,
      inLanguage: ["en", "ar"],
      publisher: { "@id": `${siteUrl}/#organization` },
    },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLang();

  // Arabic partner fonts are only registered when the locale needs them. A
  // static import would HTTP Link-preload every weight on English pages too.
  let arabicClass = "";
  let arabicStyle: CSSProperties | undefined;
  if (lang === "ar") {
    const { arabicFontStyle, arabicFontVariables } = await import("@/app/fonts-ar");
    arabicClass = arabicFontVariables;
    arabicStyle = arabicFontStyle(lang, {
      "--font-figtree": ["sans", figtree],
      "--font-cormorant": ["serif", cormorant],
      "--font-great-vibes": ["script", greatVibes],
    });
  }

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      data-scroll-behavior="smooth"
      className={`${figtree.variable} ${cormorant.variable} ${greatVibes.variable} ${arabicClass} h-full antialiased`}
      style={arabicStyle}
      suppressHydrationWarning
    >
      <head>
        {/* Early LCP still for the marketing home hero (safe on other routes: 51KB). */}
        <link
          rel="preload"
          as="image"
          href="/videos/hero-poster.webp"
          type="image/webp"
          fetchPriority="high"
        />
      </head>
      <body className="min-h-full flex flex-col font-sans" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LangProvider lang={lang}>{children}</LangProvider>
        <VisitTracker />
        <DevtoolsGuard />
        {/* Analytics / Speed Insights after idle so they stay off LCP/INP. */}
        <DeferredMetrics />
        {/* Meta Pixel for Instagram ads; off unless NEXT_PUBLIC_META_PIXEL_ID is set. */}
        <MetaPixel />
      </body>
    </html>
  );
}
