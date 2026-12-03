"use client";

import { pad, useRemainingTime } from "@/hooks/useRemainingTime";
import type { Lang } from "@/lib/i18n";
import styles from "./LaceGarden.module.css";

const UNITS = {
  en: { days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", done: "Today is the day!" },
  ar: { days: "أيام", hours: "ساعات", minutes: "دقائق", seconds: "ثواني", done: "النهارده اليوم المنتظر!" },
} as const;

const ORDER = ["days", "hours", "minutes", "seconds"] as const;

/** "39 : 06 : 41 : 57" with small labels under each number. */
export default function Countdown({ start, lang }: { start: string; lang: Lang }) {
  const remaining = useRemainingTime(start);
  const t = UNITS[lang];

  if (remaining?.done) return <p className={styles.countdownDone}>{t.done}</p>;

  return (
    // Days stay on the left in Arabic too, like a clock.
    <div className={styles.countdown} dir="ltr" aria-live="off">
      {ORDER.map((unit, i) => (
        <span key={unit} className={styles.countdownCell}>
          {i > 0 ? (
            <span className={styles.countdownColon} aria-hidden="true">
              :
            </span>
          ) : null}
          <span className={styles.countdownUnit}>
            <span className={styles.countdownValue}>{remaining ? pad(remaining[unit]) : "--"}</span>
            <span className={styles.countdownLabel} lang={lang}>
              {t[unit]}
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}
