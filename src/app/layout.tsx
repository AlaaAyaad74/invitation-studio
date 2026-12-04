import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Alex_Brush, Cormorant_Garamond, Figtree, Great_Vibes } from "next/font/google";
import { arabicFontStyle, arabicFontVariables } from "@/app/fonts-ar";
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
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin"],
  weight: "400",
});

// Self-hosted (was a render-blocking Google Fonts @import). Only the Botanical
// and Heritage templates use it, so it is not preloaded on every page.
const alexBrush = Alex_Brush({
  variable: "--font-alex-brush",
  subsets: ["latin"],
  weight: "400",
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
    icon: [
      { url: "/favicon.ico", sizes: "32x32", type: "image/x-icon" },
      { url: "/logo.webp", sizes: "899x776", type: "image/webp" },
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
      name: siteConfig.name,
      url: siteUrl,
      email: siteConfig.email,
      sameAs: [siteConfig.instagramUrl, siteConfig.tiktokUrl],
      logo: `${siteUrl}/logo.webp`,
      image: `${siteUrl}/og.png`,
      description: siteConfig.description,
    },
    {
      "@type": "ProfessionalService",
      name: siteConfig.name,
      url: siteUrl,
      email: siteConfig.email,
      sameAs: [siteConfig.instagramUrl, siteConfig.tiktokUrl],
      image: `${siteUrl}/logo.webp`,
      description: siteConfig.description,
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
      name: siteConfig.name,
      url: siteUrl,
      description: siteConfig.description,
      inLanguage: "en",
      publisher: {
        "@type": "Organization",
        name: siteConfig.name,
        logo: `${siteUrl}/logo.webp`,
      },
    },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLang();

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      data-scroll-behavior="smooth"
      className={`${figtree.variable} ${cormorant.variable} ${greatVibes.variable} ${alexBrush.variable} ${arabicFontVariables} h-full antialiased`}
      style={arabicFontStyle(lang, {
        "--font-figtree": ["sans", figtree],
        "--font-cormorant": ["serif", cormorant],
        "--font-great-vibes": ["script", greatVibes],
        "--font-alex-brush": ["script", alexBrush],
      })}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LangProvider lang={lang}>{children}</LangProvider>
        <VisitTracker />
        <DevtoolsGuard />
        <Analytics />
        {/* Real-visitor load timings (Core Web Vitals) in the Vercel dashboard. */}
        <SpeedInsights />
        {/* Meta Pixel for Instagram ads; off unless NEXT_PUBLIC_META_PIXEL_ID is set. */}
        <MetaPixel />
      </body>
    </html>
  );
}
