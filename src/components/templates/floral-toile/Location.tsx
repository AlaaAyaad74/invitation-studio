import FadeIn from "@/components/templates/heritage-script/FadeIn";
import type { Lang } from "@/lib/i18n";
import styles from "./FloralToile.module.css";

const COPY = {
  en: { open: "Open in Maps", directions: "Get directions", map: "Map" },
  ar: { open: "افتح في الخرائط", directions: "الاتجاهات", map: "خريطة" },
} as const;

type LocationProps = {
  heading: string;
  venue: { name: string; address?: string; mapUrl?: string; mapQuery: string };
  lang: Lang;
};

/** Venue name, an embedded Google map, and a "Get directions" link. */
export default function Location({ heading, venue, lang }: LocationProps) {
  const t = COPY[lang];
  const query = encodeURIComponent(venue.mapQuery);
  const embed = `https://maps.google.com/maps?q=${query}&z=15&hl=${lang}&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${query}`;
  const open =
    venue.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${query}`;

  return (
    <section className={styles.location} aria-label={heading}>
      <FadeIn as="h2" className={styles.heading}>
        {heading}
      </FadeIn>
      <FadeIn delay={150}>
        <p className={styles.locationName}>{venue.name}</p>
        {venue.address ? (
          <p className={styles.locationAddress}>{venue.address}</p>
        ) : null}
      </FadeIn>

      <FadeIn delay={300} className={styles.map}>
        <iframe
          src={embed}
          title={`${t.map}: ${venue.name}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className={styles.mapFrame}
        />
        <a
          href={open}
          target="_blank"
          rel="noreferrer"
          className={styles.mapOpen}
        >
          {t.open}
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={styles.mapOpenIcon}
          >
            <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
          </svg>
        </a>
      </FadeIn>

      <FadeIn delay={450}>
        <a
          href={directions}
          target="_blank"
          rel="noreferrer"
          className={styles.directions}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={styles.directionsIcon}
          >
            <path d="M21 3 3 10.5l7.5 3L13.5 21Z" />
          </svg>
          {t.directions}
        </a>
      </FadeIn>
    </section>
  );
}
