"use client";

import FadeIn from "@/components/templates/heritage-script/FadeIn";
import FlowerReveal from "@/components/templates/moonlit-gate/FlowerReveal";
import { taperedCrescent } from "@/components/templates/moonlit-gate/crescent";
import { templateCopy } from "@/data/template-copy";
import { pad, useRemainingTime } from "@/hooks/useRemainingTime";
import type { Lang } from "@/lib/i18n";
import styles from "./Sections.module.css";

const UNITS = ["days", "hours", "minutes", "seconds"] as const;

/** Thin gold crescent hugging each number. */
const UNIT_CRESCENT = taperedCrescent({ cx: 50, cy: 50, r: 46, thick: 9, span: 128 });

const COPY = {
  en: {
    kicker: "Save the date",
    title: "The countdown has begun",
    note: "We can't wait to celebrate this day with you.",
    done: "Tonight is the night",
    short: { days: "Days", hours: "Hours", minutes: "Mins", seconds: "Secs" },
  },
  ar: {
    kicker: "احجز الميعاد",
    title: "العد التنازلي بدأ",
    note: "مستنيينكم تفرحوا معانا اليوم ده.",
    done: "النهارده الليلة الكبيرة",
    short: { days: "يوم", hours: "ساعة", minutes: "دقيقة", seconds: "ثانية" },
  },
} as const;

export default function Countdown({ start, lang }: { start: string; lang: Lang }) {
  const remaining = useRemainingTime(start);
  const t = COPY[lang];

  return (
    <section className={styles.section} aria-label={templateCopy(lang).countdownLabel}>
      <FlowerReveal float>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/moonlit-gate/moon-garland.webp"
          alt=""
          width={1100}
          height={401}
          loading="lazy"
          className={styles.moon}
        />
      </FlowerReveal>
      <FadeIn delay={150}>
        <p className={styles.kicker}>{t.kicker}</p>
      </FadeIn>
      <FadeIn delay={300}>
        <h2 className={styles.title}>{remaining?.done ? t.done : t.title}</h2>
      </FadeIn>

      {remaining?.done ? null : (
        <FadeIn delay={450}>
          <div className={styles.units} role="timer">
            {UNITS.map((unit) => (
              <div key={unit} className={styles.unit}>
                <span className={styles.moonUnit}>
                  <svg viewBox="0 0 100 100" className={styles.unitCrescent} aria-hidden="true">
                    <defs>
                      <linearGradient id="mg-unit-gold" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#fff6df" />
                        <stop offset="0.5" stopColor="#ecd39c" />
                        <stop offset="1" stopColor="#c39a52" />
                      </linearGradient>
                    </defs>
                    <path d={UNIT_CRESCENT} fill="url(#mg-unit-gold)" />
                  </svg>
                  <span className={styles.unitStar} aria-hidden="true" />
                  <span key={remaining?.[unit] ?? unit} className={`${styles.unitValue} ${styles.tick}`}>
                    {remaining ? (unit === "days" ? remaining.days : pad(remaining[unit])) : "—"}
                  </span>
                </span>
                <span className={styles.unitLabel}>{t.short[unit]}</span>
              </div>
            ))}
          </div>
        </FadeIn>
      )}

      <FadeIn delay={600}>
        <p className={styles.note} style={{ marginTop: "1.5rem" }}>
          {t.note}
        </p>
      </FadeIn>
    </section>
  );
}
