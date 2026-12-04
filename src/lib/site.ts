export const siteConfig = {
  name: "Invitation Studio",
  tagline: "Invitation websites that feel like the day itself.",
  description:
    "Browse wedding invitation website templates, invitation photos and videos, then make them yours, or commission custom couple logos and bespoke invitation sites.",
  email: "hello@vowcraft.studio",
  instagram: "invitation.studio0",
  instagramUrl: "https://www.instagram.com/invitation.studio0",
  tiktok: "invitationstudio00",
  tiktokUrl: "https://www.tiktok.com/@invitationstudio00",
  keywords: [
    "wedding invitation websites",
    "digital wedding invitations",
    "online wedding invitations",
    "invitation photos",
    "invitation videos",
    "wedding invitation cards",
    "custom couple logo",
    "bespoke invitation site",
    "wedding RSVP website",
    "Invitation Studio",
  ],
} as const;

/**
 * The site's public origin, used for metadataBase, canonical URLs, the
 * sitemap, robots.txt, JSON-LD and emailed links.
 *
 * 1. NEXT_PUBLIC_SITE_URL (set for Production only).
 * 2. Vercel production: the project's production domain.
 * 3. Vercel preview: that deployment's own URL, so a preview never claims the
 *    production domain as its canonical.
 * 4. Local dev: http://localhost:3000.
 */
export function getSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }

  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  const deployment = process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL;
  if (process.env.VERCEL_ENV && deployment) {
    return `https://${deployment}`;
  }

  return "http://localhost:3000";
}
