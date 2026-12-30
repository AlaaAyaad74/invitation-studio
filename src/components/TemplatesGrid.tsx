import ImageWithSkeleton from "@/components/ImageWithSkeleton";
import Reveal from "@/components/Reveal";
import ShareButton from "@/components/ShareButton";
import { getTemplates } from "@/data/templates";
import { getLang } from "@/lib/i18n-server";
import { isInviteTemplate } from "@/lib/invites/schema";
import Link from "next/link";

const COPY = {
  en: {
    kicker: "Templates",
    title: "Invitation sites ready for your names.",
    lead: "Each design is a complete wedding website: choose a look, personalize the details, and share a link your guests will love.",
    alt: (title: string) => `${title} invitation template`,
    soon: "Coming soon",
    preview: "Preview & personalize",
    create: "Fill in your details yourself",
  },
  ar: {
    kicker: "التصميمات",
    title: "مواقع دعوات جاهزة لأساميكم.",
    lead: "كل تصميم هو موقع فرح كامل؛ اختاروا الشكل، وظبطوا التفاصيل، وابعتوا لينك ضيوفكم هيحبوه.",
    alt: (title: string) => `تصميم دعوة ${title}`,
    soon: "قريبًا",
    preview: "اتفرج وخصّص",
    create: "اكتب بياناتك بنفسك",
  },
} as const;

export default async function TemplatesGrid() {
  const lang = await getLang();
  const t = COPY[lang];
  // "Coming soon" designs stay in the data but are not shown publicly.
  const publicTemplates = getTemplates(lang).filter((template) => !template.comingSoon);
  return (
    <section id="templates" className="cv-auto relative overflow-hidden py-10 sm:py-14 lg:py-16">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ivory via-ivory-deep/60 to-ivory" />
      <div className="texture-grain pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative mx-auto max-w-6xl px-3 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-sm tracking-[0.2em] text-rose uppercase">
            {t.kicker}
          </p>
          <h2 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
            {t.title}
          </h2>
          <p className="mt-4 max-w-lg text-ink-muted">
            {t.lead}
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-2 sm:gap-6 lg:grid-cols-3">
          {publicTemplates.map((template, index) => {
            const card = (
              <>
                <div className="relative aspect-[9/16] overflow-hidden bg-ivory-deep">
                  <ImageWithSkeleton
                    src={template.image}
                    alt={t.alt(template.title)}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                    loading="lazy"
                    fetchPriority="low"
                    quality={60}
                    className="object-cover object-top transition duration-700 group-hover:scale-[1.04]"
                    wrapperClassName="absolute inset-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
                  <span className="absolute bottom-3 start-3 text-[10px] tracking-[0.16em] text-white/90 uppercase sm:bottom-4 sm:start-4 sm:text-xs sm:tracking-[0.18em]">
                    {template.style}
                  </span>
                  {template.comingSoon ? (
                    <span className="absolute end-2 top-2 bg-white/95 px-2 py-1 text-[9px] tracking-[0.14em] text-ink uppercase sm:end-4 sm:top-4 sm:px-3 sm:py-1.5 sm:text-[11px] sm:tracking-[0.16em]">
                      {t.soon}
                    </span>
                  ) : null}
                </div>
                <div className="space-y-1 p-3 sm:space-y-2 sm:p-5">
                  <h3 className="font-display text-lg leading-tight text-ink sm:text-2xl">
                    {template.title}
                  </h3>
                  <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">
                    {template.description}
                  </p>
                  <span className="hidden pt-2 text-sm tracking-wide text-ink-muted uppercase transition group-hover:text-ink sm:inline-flex">
                    {template.comingSoon ? t.soon : t.preview}
                  </span>
                </div>
              </>
            );

            const createId = template.comingSoon ? null : template.href?.replace("/templates/", "");

            return (
              <Reveal key={template.id} delayMs={index * 90}>
                <article className="group relative h-full overflow-hidden bg-white shadow-[0_18px_40px_-28px_color-mix(in_srgb,var(--ink)_45%,transparent)]">
                  {template.href ? (
                    <Link
                      href={template.href}
                      className="block h-full outline-offset-4"
                    >
                      {card}
                    </Link>
                  ) : (
                    card
                  )}
                  {template.href && !template.comingSoon ? (
                    <ShareButton
                      title={template.title}
                      path={template.href}
                      side="left"
                    />
                  ) : null}
                </article>
                {createId && isInviteTemplate(createId) ? (
                  <Link
                    href={`/create/${createId}`}
                    className="mt-3 inline-flex items-center gap-1 text-sm text-ink underline decoration-gold/60 underline-offset-4 hover:decoration-gold"
                  >
                    {t.create}
                    <span aria-hidden className="rtl:-scale-x-100">→</span>
                  </Link>
                ) : null}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
