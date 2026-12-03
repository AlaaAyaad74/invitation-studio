import AddToCalendar from "@/components/templates/AddToCalendar";
import FadeIn from "@/components/templates/heritage-script/FadeIn";
import FlowerReveal from "@/components/templates/moonlit-gate/FlowerReveal";
import { getCalendarUrl, type MoonlitGateInvitation } from "@/data/moonlit-gate";
import { templateCopy } from "@/data/template-copy";
import styles from "./Sections.module.css";

const COPY = {
  en: { celebration: "The celebration", venue: "The venue" },
  ar: { celebration: "الاحتفال", venue: "المكان" },
} as const;

export function Celebration({
  data,
  calendarUrl = getCalendarUrl(data),
}: {
  data: MoonlitGateInvitation;
  calendarUrl?: string;
}) {
  const t = COPY[data.lang];
  const { dateLabel } = data;
  const date =
    data.lang === "ar"
      ? `${dateLabel.day} ${dateLabel.month} ${dateLabel.year}`
      : `${dateLabel.month} ${dateLabel.day}, ${dateLabel.year}`;

  return (
    <section className={styles.section} aria-label={t.celebration}>
      <FlowerReveal float>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/moonlit-gate/rose-bouquet.webp"
          alt=""
          width={900}
          height={576}
          loading="lazy"
          className={`${styles.art} ${styles.artBouquet}`}
        />
      </FlowerReveal>
      <FadeIn delay={150}>
        <p className={styles.kicker}>{t.celebration}</p>
        <p className={styles.sub} style={{ marginTop: "0.9rem" }}>
          {dateLabel.weekday}
        </p>
      </FadeIn>
      <FadeIn delay={300}>
        <p className={styles.value}>{date}</p>
        <p className={styles.note}>{data.timeLabel}</p>
      </FadeIn>
      <FadeIn delay={450}>
        <AddToCalendar template={data.calendarId} href={calendarUrl} className={styles.button}>
          {templateCopy(data.lang).addToCalendar}
        </AddToCalendar>
      </FadeIn>
    </section>
  );
}

export function Venue({ data }: { data: MoonlitGateInvitation }) {
  const t = COPY[data.lang];
  const { venue } = data;

  return (
    <section className={styles.section} aria-label={t.venue}>
      <FlowerReveal>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/moonlit-gate/arch-animated.webp"
          alt=""
          width={500}
          height={445}
          loading="lazy"
          className={`${styles.art} ${styles.artArch}`}
        />
      </FlowerReveal>
      <FadeIn delay={150}>
        <p className={styles.kicker}>{t.venue}</p>
      </FadeIn>
      <FadeIn delay={300}>
        <p className={styles.value}>{venue.name}</p>
        <p className={styles.sub}>{venue.city}</p>
      </FadeIn>
      <FadeIn delay={450}>
        <a href={venue.mapUrl} target="_blank" rel="noreferrer" className={styles.button}>
          {templateCopy(data.lang).openLocation}
        </a>
      </FadeIn>
    </section>
  );
}
