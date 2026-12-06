import StarIcon from "@/components/icons/StarIcon";
import Reveal from "@/components/Reveal";
import { DeferredReviews } from "@/components/home/DeferredGalleries";
import { reviews, type Review } from "@/data/reviews";
import { getLang } from "@/lib/i18n-server";

const COPY = {
  en: {
    kicker: "Reviews",
    title: "Kind words from our couples.",
    lead: "Real messages sent to us after the invitation went out, shared with love, exactly as they arrived.",
    everyCouple: "From every couple",
    rated: "Rated 5 out of 5",
    sentOn: { WhatsApp: "Sent on WhatsApp", Instagram: "Sent on Instagram" },
    prev: "Previous reviews",
    next: "Next reviews",
    pause: "Pause reviews",
    play: "Play reviews",
  },
  ar: {
    kicker: "آراء العملاء",
    title: "كلام حلو من عرساننا.",
    lead: "رسايل حقيقية وصلتنا بعد ما الدعوة اتبعتت، منشورة بحب وزي ما وصلتنا بالظبط.",
    everyCouple: "من كل العرسان",
    rated: "تقييم 5 من 5",
    sentOn: { WhatsApp: "اتبعتت على واتساب", Instagram: "اتبعتت على إنستجرام" },
    prev: "التقييمات السابقة",
    next: "التقييمات التالية",
    pause: "إيقاف التقييمات",
    play: "تشغيل التقييمات",
  },
} as const;

function ReviewQuotes({ items }: { items: Review[] }) {
  return (
    <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((review) => (
        <li key={review.id} className="border border-ivory-deep bg-white px-5 py-6">
          <p className="font-display text-2xl leading-snug text-ink" dir="rtl">
            {review.quote}
          </p>
          <p className="mt-4 text-sm tracking-wide text-ink-muted">{review.couple}</p>
        </li>
      ))}
    </ul>
  );
}

function Stars({ className = "h-3.5 w-3.5", label }: { className?: string; label: string }) {
  return (
    <span className="flex gap-0.5 text-gold" role="img" aria-label={label}>
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon key={i} className={`${className} fill-current`} />
      ))}
    </span>
  );
}

export default async function Reviews() {
  const lang = await getLang();
  const t = COPY[lang];
  const localized = reviews.map((review) => ({
    ...review,
    couple: lang === "ar" ? review.coupleAr : review.couple,
  }));

  return (
    <section id="reviews" className="cv-auto relative overflow-hidden py-10 sm:py-14 lg:py-16">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ivory via-ivory-deep/60 to-ivory" />
      <div className="texture-grain pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -left-20 top-16 h-72 w-72 rounded-full bg-rose/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-10 h-64 w-64 rounded-full bg-gold/15 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-3 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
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

          <Reveal delayMs={120} className="shrink-0">
            <div className="inline-flex items-center gap-4 border border-ivory-deep bg-white/70 px-5 py-4 backdrop-blur-sm">
              <span className="font-display text-5xl leading-none text-ink">5.0</span>
              <span className="space-y-1.5">
                <Stars className="h-4 w-4" label={t.rated} />
                <span className="block text-xs tracking-[0.14em] text-ink-muted uppercase">
                  {t.everyCouple}
                </span>
              </span>
            </div>
          </Reveal>
        </div>

        <DeferredReviews
          reviews={localized}
          arabicClass="font-display"
          copy={t}
          fallback={<ReviewQuotes items={localized} />}
        />
      </div>
    </section>
  );
}
