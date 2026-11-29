import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getTemplates } from "@/data/templates";
import { getLang } from "@/lib/i18n-server";
import { INVITE_TEMPLATES, isInviteTemplate } from "@/lib/invites/schema";
import CreateForm from "./CreateForm";

type PageProps = { params: Promise<{ template: string }> };

const COPY = {
  en: {
    kicker: "Create your invitation",
    lead: "Fill in your details and photos. We review them, publish your invitation, and email you its link.",
    preview: "See the template",
  },
  ar: {
    kicker: "اعمل دعوتك",
    lead: "اكتب بياناتكم وارفع صوركم. هنراجعها وننشر الدعوة ونبعتلك اللينك على الإيميل.",
    preview: "شوف التصميم",
  },
} as const;

export function generateStaticParams() {
  return INVITE_TEMPLATES.map((template) => ({ template }));
}

export const metadata: Metadata = {
  title: "Create your invitation",
  robots: { index: false, follow: true },
};

export default async function CreatePage({ params }: PageProps) {
  const { template } = await params;
  if (!isInviteTemplate(template)) notFound();

  const lang = await getLang();
  const t = COPY[lang];
  const href = `/templates/${template}`;
  const info = getTemplates(lang).find((item) => item.href === href);

  return (
    <>
      <Header />
      <main className="flex-1 bg-ivory">
        <section className="mx-auto max-w-3xl px-4 pt-32 pb-10 sm:px-8 sm:pt-36">
          <p className="text-sm tracking-[0.2em] text-rose uppercase">{t.kicker}</p>
          <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
            {info?.title ?? template}
          </h1>
          <p className="mt-4 max-w-xl text-ink-muted">{t.lead}</p>
          <Link href={href} className="mt-3 inline-block text-sm text-ink underline underline-offset-4">
            {t.preview}
          </Link>
          <div className="mt-10">
            <CreateForm template={template} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
