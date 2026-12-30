import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Request sent",
  robots: { index: false, follow: false },
};

const COPY = {
  en: {
    title: "Your request is on its way",
    lead: "We received your details. Once we review them, we email you your invitation link.",
    home: "Back to the templates",
  },
  ar: {
    title: "طلبك وصل",
    lead: "استلمنا بياناتكم. أول ما نراجعها هنبعتلكم لينك الدعوة على الإيميل.",
    home: "ارجع للتصميمات",
  },
} as const;

export default async function CreateDonePage() {
  const t = COPY[await getLang()];
  return (
    <>
      <Header />
      <main className="flex flex-1 items-center bg-ivory">
        <section className="mx-auto max-w-xl px-4 pt-36 pb-24 text-center">
          <p className="text-4xl">♡</p>
          <h1 className="mt-4 font-display text-4xl text-ink">{t.title}</h1>
          <p className="mt-4 text-ink-muted">{t.lead}</p>
          <Link href="/#templates" className="mt-8 inline-block rounded-full bg-ink px-6 py-3 text-white">
            {t.home}
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
