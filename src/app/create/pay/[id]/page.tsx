import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { formatOriginalPrice, formatPrice } from "@/lib/contact";
import { getLang } from "@/lib/i18n-server";
import { getDraft, keepDraft } from "@/lib/invites/requests";
import { coupleTitle } from "@/lib/invites/schema";
import PayForm from "./PayForm";

type PageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false, follow: false },
};

const COPY = {
  en: {
    kicker: "Last step",
    title: "Pay and send for review",
    expiredTitle: "This page has expired",
    expired: "Your invitation details are kept for a limited time. Please fill in the form again.",
    home: "Back to the templates",
  },
  ar: {
    kicker: "آخر خطوة",
    title: "ادفع وابعت للمراجعة",
    expiredTitle: "الصفحة دي انتهت",
    expired: "بنحتفظ ببيانات الدعوة لفترة محدودة. املا الفورم تاني من فضلك.",
    home: "ارجع للتصميمات",
  },
} as const;

/** /create/pay/<draft id>: the customer pays, uploads the receipt, and sends. */
export default async function PayPage({ params }: PageProps) {
  const { id } = await params;
  const lang = await getLang();
  const t = COPY[lang];
  const form = await getDraft(id).catch(() => null);
  if (form) await keepDraft(id).catch((error) => console.error("keepDraft failed", error));

  return (
    <>
      <Header />
      <main className="flex-1 bg-ivory">
        <section className="mx-auto max-w-xl px-4 pt-32 pb-20 sm:pt-36">
          {form ? (
            <>
              <p className="text-sm tracking-wide text-gold">{t.kicker}</p>
              <h1 className="mt-2 font-display text-4xl text-ink">{t.title}</h1>
              <p className="mt-2 text-ink-muted" dir="auto">
                {coupleTitle(form.couple)}
              </p>
              <PayForm
                draftId={id}
                lang={lang}
                price={formatPrice("template", lang)}
                originalPrice={formatOriginalPrice("template", lang)}
                whatsapp={form.contact.phone}
                email={form.contact.email}
              />
            </>
          ) : (
            <div className="text-center">
              <h1 className="font-display text-3xl text-ink">{t.expiredTitle}</h1>
              <p className="mt-4 text-ink-muted">{t.expired}</p>
              <Link href="/#templates" className="mt-8 inline-block rounded-full bg-ink px-6 py-3 text-white">
                {t.home}
              </Link>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
