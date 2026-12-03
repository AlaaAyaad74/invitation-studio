import Image from "next/image";
import type { CSSProperties } from "react";
import StudioCredit, { type GuestBranding } from "@/components/templates/StudioCredit";
import { LACE_ART, type LaceGardenInvitation } from "@/data/custom-couples/lace-garden";
import BlurText from "./BlurText";
import Countdown from "./Countdown";
import HeroMusic from "./HeroMusic";
import { OPEN_EVENT } from "./events";
import Opener from "./Opener";
import Rsvp from "./Rsvp";
import TypeText from "./TypeText";
import WriteIn from "./WriteIn";
import styles from "./LaceGarden.module.css";

const COPY = {
  en: {
    hint: "Tap the envelope to open",
    open: "Open the invitation",
    saveTheDate: "Save the Date",
    countdown: "Countdown",
    time: "Time",
    location: "Open the location",
    rsvp: "RSVP",
  },
  ar: {
    hint: "اضغط الظرف لفتح الدعوة",
    open: "افتح الدعوة",
    saveTheDate: "احفظ الموعد",
    countdown: "العد التنازلي",
    time: "الساعة",
    location: "افتح اللوكيشن",
    rsvp: "تأكيد الحضور",
  },
} as const;

/* ---------- Line icons for the card ---------- */

function Chandelier() {
  return (
    <svg viewBox="0 0 32 32" className={styles.detailIcon} aria-hidden="true">
      {/* Chain and stem */}
      <path d="M16 1v3M16 4.5a1 1 0 1 0 0 .01M16 6v19" />
      {/* Candles with flames */}
      <path d="M7 8.5v4M12 7.5v4.5M20 7.5v4.5M25 8.5v4M16 8v3" />
      <path d="M7 7.6c-.6-.7 0-1.6 0-2 0 .4.6 1.3 0 2ZM12 6.6c-.6-.7 0-1.6 0-2 0 .4.6 1.3 0 2ZM20 6.6c-.6-.7 0-1.6 0-2 0 .4.6 1.3 0 2ZM25 7.6c-.6-.7 0-1.6 0-2 0 .4.6 1.3 0 2Z" />
      <path d="M5.5 12.5h3M10.5 12h3M18.5 12h3M23.5 12.5h3" />
      {/* Arms */}
      <path d="M7 12.5q9 7 18 0M12 12q4 3.5 8 0M9 17q7 5 14 0" />
      {/* Crystal drops */}
      <path d="M7 12.5v3.5M25 12.5v3.5M9.5 17v4M22.5 17v4M12.5 19v4M19.5 19v4" />
      <circle cx="7" cy="17" r=".8" />
      <circle cx="25" cy="17" r=".8" />
      <circle cx="9.5" cy="22" r=".8" />
      <circle cx="22.5" cy="22" r=".8" />
      <circle cx="12.5" cy="24" r=".8" />
      <circle cx="19.5" cy="24" r=".8" />
      {/* Finial */}
      <path d="M14.5 25h3l-1.5 5.5Z" />
    </svg>
  );
}

function Clock() {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 7.6 : 8.4;
    const p = (r: number) => `${(16 + Math.sin(a) * r).toFixed(2)} ${(16 - Math.cos(a) * r).toFixed(2)}`;
    return `M${p(r1)}L${p(9.6)}`;
  }).join("");
  return (
    <svg viewBox="0 0 32 32" className={styles.detailIcon} aria-hidden="true">
      <circle cx="16" cy="16" r="13" />
      <circle cx="16" cy="16" r="11" />
      <path d={ticks} />
      <path d="M16 16 11.5 11M16 16l5.5 1.5" strokeWidth="1.4" />
      <circle cx="16" cy="16" r=".9" />
    </svg>
  );
}

function Calendar() {
  return (
    <svg viewBox="0 0 32 32" className={styles.detailIcon} aria-hidden="true">
      <rect x="4" y="6.5" width="24" height="21" rx="1.5" />
      <path d="M4 11.5h24" />
      {/* Ring binding */}
      <path d="M8 4v5M12 4v5M16 4v5M20 4v5M24 4v5" />
      {/* Days */}
      <path d="M7.5 14.5h3v2.5h-3ZM12 14.5h3v2.5h-3ZM16.5 14.5h3v2.5h-3ZM21 14.5h3v2.5h-3ZM7.5 18.5h3V21h-3ZM12 18.5h3V21h-3ZM16.5 18.5h3V21h-3ZM21 18.5h3V21h-3ZM7.5 22.5h3V25h-3ZM12 22.5h3V25h-3ZM16.5 22.5h3V25h-3Z" />
    </svg>
  );
}

/**
 * Divider under the countdown: a four-point star between mirrored scrolls,
 * dots, and a little sparkle at each end. The left half is drawn once and
 * mirrored.
 */
function Ornament() {
  return (
    <svg viewBox="0 0 320 44" className={styles.ornament} aria-hidden="true">
      <defs>
        <g id="lace-ornament-half">
          {/* Line */}
          <path d="M28 22H150" />
          {/* End sparkle */}
          <path d="M40 10v24M28 22h24M35 17l10 10M45 17 35 27" strokeWidth="0.8" />
          <path d="M40 13 42 22 40 31 38 22Z" className={styles.ornamentFill} />
          {/* Dot pair */}
          <circle cx="70" cy="15" r="2" className={styles.ornamentFill} />
          <circle cx="70" cy="29" r="2" className={styles.ornamentFill} />
          {/* Heart-like hooks */}
          <path d="M101 22C92 22 85 18 87 12.5 88.6 8.5 95 9 95.5 13.5M101 22C92 22 85 26 87 31.5 88.6 35.5 95 35 95.5 30.5" />
          {/* Big scrolls to the star */}
          <path d="M149 22C139 11 124 5 114.5 8.5 107 11.5 108.5 20.5 114.5 19.5 119 18.7 118.5 12.5 114 13" />
          <path d="M149 22C139 33 124 39 114.5 35.5 107 32.5 108.5 23.5 114.5 24.5 119 25.3 118.5 31.5 114 31" />
          {/* Inner curl */}
          <path d="M151 22C147 15.5 135.5 15.5 135.5 22.5 135.5 28 142 30 144.8 26.2 146.8 23.3 144 20 141.2 22" />
        </g>
      </defs>
      <use href="#lace-ornament-half" />
      <use href="#lace-ornament-half" transform="matrix(-1 0 0 1 320 0)" />
      {/* Centre star and its dots */}
      <path d="M160 9C161.2 18 162.5 20.8 172 22 162.5 23.2 161.2 26 160 35 158.8 26 157.5 23.2 148 22 157.5 20.8 158.8 18 160 9Z" className={styles.ornamentFill} />
      <circle cx="160" cy="3.5" r="2.2" className={styles.ornamentFill} />
      <circle cx="160" cy="40.5" r="2.2" className={styles.ornamentFill} />
    </svg>
  );
}

type InvitationProps = {
  data: LaceGardenInvitation;
  guest?: GuestBranding;
};

export default function Invitation({ data, guest }: InvitationProps) {
  const t = COPY[data.lang];
  const art = { ...LACE_ART, ...data.art };
  const fullTitle = `${data.title.script} ${data.title.main}`;
  const { details } = data;

  return (
    <div className={styles.frame} style={{ "--lace-rsvp": data.palette?.rsvp } as CSSProperties}>
      <Opener
        title={data.coverTitle ?? fullTitle}
        hint={data.coverHint ?? t.hint}
        openLabel={t.open}
        envelope={art.envelope}
        garden={art.garden}
      />

      {/* Wide screens: the misty garden and the lace heart beside the
          invitation column, as the other custom templates do. */}
      <aside
        className={styles.cover}
        style={{ backgroundImage: `url("${art.gardenMist}")` }}
        aria-hidden="true"
      >
        <div className={styles.coverHeart}>
          <Image src={art.heart} alt="" width={1059} height={1042} sizes="30rem" className={styles.heartImage} />
          <div className={styles.coverText}>
            <p className={styles.coverTitle}>{data.coverTitle ?? fullTitle}</p>
            <p className={styles.coverDate}>{data.heartDate}</p>
          </div>
        </div>
      </aside>

      <div className={styles.page} data-open="false" data-lace-content="">
        {/* Lace heart over the garden */}
        <section className={styles.hero} aria-label={data.heartTitle ?? t.saveTheDate}>
          <div
            className={styles.heroGarden}
            style={{ backgroundImage: `url("${art.gardenMist}")` }}
            aria-hidden="true"
          />
          <div className={styles.heart}>
            <Image
              src={art.heart}
              alt=""
              width={1059}
              height={1042}
              sizes="(max-width: 480px) 88vw, 420px"
              className={styles.heartImage}
            />
            <div className={styles.heartText}>
              <p className={styles.heartTitle}>
                <BlurText text={data.heartTitle ?? t.saveTheDate} pieceClassName={styles.heartPiece} />
              </p>
              <p className={styles.heartDate}>
                <TypeText text={data.heartDate} speed={110} delay={1750} startEvent={OPEN_EVENT} />
              </p>
            </div>
          </div>
          {data.music ? <HeroMusic src={data.music} lang={data.lang} /> : null}
        </section>

        {/* Countdown */}
        <section className={styles.countdownSection} aria-label={t.countdown}>
          <WriteIn>{t.countdown}</WriteIn>
          <Countdown start={data.start} lang={data.countdownLang ?? data.lang} />
          <Ornament />
        </section>

        {/* The card on the tall garden: sky behind it, fountain under it */}
        <section
          className={styles.cardSection}
          style={{ backgroundImage: `url("${art.gardenTall}")` }}
          aria-label={fullTitle}
        >
          <div className={styles.cardWrap}>
            <div className={styles.card} style={{ backgroundImage: `url("${art.card}")` }}>
              <h2 className={styles.cardTitle}>
                <span className={styles.cardScript}>{data.title.script}</span>
                <span className={styles.cardMain}>{data.title.main}</span>
              </h2>
              <p className={styles.cardSubtitle}>{data.subtitle}</p>
              <ul className={styles.details}>
                <li>
                  <Chandelier />
                  <span>{details.place}</span>
                </li>
                <li>
                  <Clock />
                  <span>
                    {t.time}
                    <br />
                    <bdi>{details.time}</bdi>
                  </span>
                </li>
                <li>
                  <Calendar />
                  <span>
                    {details.weekday}
                    <br />
                    <bdi>{details.date}</bdi>
                  </span>
                </li>
              </ul>
              {data.venue.mapUrl ? (
                <a
                  href={data.venue.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.locationBadge}
                  aria-label={t.location}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- SVG badge, no resizing needed */}
                  <img src={art.locationPin} alt="" width={1200} height={1200} />
                </a>
              ) : null}
            </div>
          </div>
        </section>

        {data.rsvp ? (
          <section className={styles.rsvpSection} aria-label={t.rsvp}>
            <Rsvp
              whatsapp={data.rsvp.whatsapp}
              title={fullTitle}
              lang={data.lang}
              messageLabel={data.rsvp.messageLabel}
            />
          </section>
        ) : null}

        <div className={styles.creditBand}>
          <StudioCredit className={styles.credit} guest={guest} lang={data.lang} />
        </div>
      </div>
    </div>
  );
}
