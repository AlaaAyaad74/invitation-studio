"use client";

import { useRemainingTime } from "@/hooks/useRemainingTime";
import type { Lang } from "@/lib/i18n";

const UNITS = {
  en: {
    days: "days",
    hours: "hours",
    minutes: "min",
    seconds: "sec",
    done: "Today is the day!",
  },
  ar: {
    days: "يوم",
    hours: "ساعة",
    minutes: "دقيقة",
    seconds: "ثانية",
    done: "النهارده اليوم الكبير!",
  },
} as const;

/** One line: "27 days 0 hours 20 min 11 sec". */
export default function CountdownLine({
  start,
  lang,
  className,
}: {
  start: string;
  lang: Lang;
  className?: string;
}) {
  const remaining = useRemainingTime(start);
  const t = UNITS[lang];

  if (remaining?.done) return <p className={className}>{t.done}</p>;

  return (
    <p className={className} aria-live="off">
      {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
        <span key={unit}>
          <bdi>{remaining ? remaining[unit] : "–"}</bdi> {t[unit]}{" "}
        </span>
      ))}
    </p>
  );
}
