import type { Lang } from "@/lib/i18n";
import styles from "./FloralToile.module.css";

const WEEKDAYS = {
  // Index 0 = Sunday, like Date#getUTCDay.
  en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  ar: ["ح", "ن", "ث", "ر", "خ", "ج", "س"],
} as const;

/** Week starts Monday in English, Saturday in Arabic. */
const WEEK_START = { en: 1, ar: 6 } as const;

type MonthCalendarProps = {
  /** Event start, ISO; its own date (not the viewer's time zone) is used. */
  start: string;
  title: string;
  lang: Lang;
};

/** The event's month as a grid, with a heart on the day. */
export default function MonthCalendar({
  start,
  title,
  lang,
}: MonthCalendarProps) {
  const [year, month, day] = start.slice(0, 10).split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const weekStart = WEEK_START[lang];
  const lead = (firstWeekday - weekStart + 7) % 7;
  const headers = Array.from(
    { length: 7 },
    (_, i) => WEEKDAYS[lang][(weekStart + i) % 7],
  );
  const cells: (number | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className={styles.calendar} role="group" aria-label={title}>
      <p className={styles.calendarTitle}>{title}</p>
      <div className={styles.calendarGrid}>
        {headers.map((name) => (
          <span key={name} className={styles.calendarHead}>
            {name}
          </span>
        ))}
        {cells.map((value, i) =>
          value === null ? (
            <span key={`blank-${i}`} />
          ) : (
            <span
              key={value}
              className={styles.calendarDay}
              data-event={value === day}
            >
              {value === day ? (
                <svg
                  viewBox="0 0 32 30"
                  aria-hidden="true"
                  className={styles.calendarHeart}
                >
                  <path d="M16 29 3.6 16.6A8 8 0 0 1 15 5.3l1 1 1-1a8 8 0 0 1 11.4 11.3Z" />
                </svg>
              ) : null}
              <span className={styles.calendarNumber}>{value}</span>
            </span>
          ),
        )}
      </div>
    </div>
  );
}
