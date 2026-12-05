import type { ReactNode } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import { contactLinkProps, ctaLabels } from "@/lib/contact";
import { getLang } from "@/lib/i18n-server";
import { getSiteUrl } from "@/lib/site";

type GalleryPageProps = {
  /** Indexable path, used for the breadcrumb trail. */
  path: "/photos" | "/videos";
  eyebrow: string;
  title: string;
  intro: ReactNode;
  ctaTitle: string;
  ctaBody: ReactNode;
  /** Service name sent with the Meta Pixel Lead event on the quote button. */
  leadService: string;
  /** Quote button text; defaults to the English label. */
  quoteLabel?: string;
  /** Swaps which corner gets the rose glow and which the gold one. */
  glow?: "rose-first" | "gold-first";
  children: ReactNode;
};

/** Shared page frame for the /photos and /videos galleries. */
export default async function GalleryPage({
  path,
  eyebrow,
  title,
  intro,
  ctaTitle,
  ctaBody,
  leadService,
  quoteLabel = ctaLabels.requestQuote,
  glow = "rose-first",
  children,
}: GalleryPageProps) {
  const rose = "bg-rose/10";
  const gold = "bg-gold/15";
  const [rightGlow, leftGlow] = glow === "rose-first" ? [rose, gold] : [gold, rose];
  const lang = await getLang();
  const homeLabel = lang === "ar" ? "الرئيسية" : "Home";
  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: homeLabel,
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: eyebrow,
        item: `${siteUrl}${path}`,
      },
    ],
  };

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main className="flex-1">
        <section className="relative overflow-hidden pt-32 pb-14 sm:pt-36 sm:pb-16">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ivory-deep/70 via-ivory to-ivory" />
          <div className={`pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full ${rightGlow} blur-3xl`} />
          <div className={`pointer-events-none absolute -left-16 bottom-10 h-64 w-64 rounded-full ${leftGlow} blur-3xl`} />

          <div className="relative mx-auto max-w-6xl px-3 sm:px-8">
            <Reveal className="max-w-2xl">
              <nav aria-label={lang === "ar" ? "مسار التنقل" : "Breadcrumb"}>
                <ol className="flex flex-wrap items-center gap-2 text-sm tracking-[0.2em] uppercase">
                  <li>
                    <Link href="/" className="text-ink-muted transition hover:text-ink">
                      {homeLabel}
                    </Link>
                  </li>
                  <li aria-hidden="true" className="text-gold">
                    /
                  </li>
                  <li className="text-rose">{eyebrow}</li>
                </ol>
              </nav>
              <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
                {title}
              </h1>
              <p className="mt-4 max-w-xl text-ink-muted">{intro}</p>
            </Reveal>

            <div className="mt-12">{children}</div>

            <Reveal className="mt-16 border border-ivory-deep bg-white/70 p-6 backdrop-blur-sm sm:p-8">
              <p className="font-display text-3xl text-ink">{ctaTitle}</p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted">
                {ctaBody}
              </p>
              <a
                {...contactLinkProps()}
                data-meta-lead={leadService}
                className="mt-6 inline-flex bg-sage-deep px-5 py-3 text-sm text-white transition hover:bg-sage"
              >
                {quoteLabel}
              </a>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
