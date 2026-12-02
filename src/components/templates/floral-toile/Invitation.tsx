import CalendarIcon from "@/components/icons/CalendarIcon";
import MapPinIcon from "@/components/icons/MapPinIcon";
import AddToCalendar from "@/components/templates/AddToCalendar";
import MusicPlayer from "@/components/templates/MusicPlayer";
import StudioCredit, {
  type GuestBranding,
} from "@/components/templates/StudioCredit";
import FadeIn from "@/components/templates/heritage-script/FadeIn";
import type { FloralToileInvitation } from "@/data/custom-couples/floral-toile";
import { templateCopy } from "@/data/template-copy";
import { whatsappUrl } from "@/lib/whatsapp";
import Carousel from "./Carousel";
import CountdownLine from "./CountdownLine";
import FallingBlossoms from "./FallingBlossoms";
import Guestbook from "./Guestbook";
import Location from "./Location";
import MonthCalendar from "./MonthCalendar";
import { OPEN_EVENT } from "./events";
import Opener from "./Opener";
import styles from "./FloralToile.module.css";

const COPY = {
  en: {
    saveTheDate: "Save the date",
    invites: "Cordially invites you",
    open: "Open",
    ceremony: "Ceremony info",
    groom: "Groom",
    bride: "Bride",
    gallery: "Photo gallery",
    reception: "Reception info",
    takesPlace: "The reception will take place at:",
    venueHeading: "Wedding reception venue",
    countdown: "Countdown",
    confirm: "Confirm attendance",
    rsvpMessage: (first: string, second: string) =>
      `Hello! I'd love to confirm my attendance at ${first} & ${second}'s celebration.`,
  },
  ar: {
    saveTheDate: "احفظ الميعاد",
    invites: "يتشرفان بدعوتكم",
    open: "افتح الدعوة",
    ceremony: "تفاصيل الحفل",
    groom: "العريس",
    bride: "العروسة",
    gallery: "ألبوم الصور",
    reception: "تفاصيل الاستقبال",
    takesPlace: "الحفل هيكون في:",
    venueHeading: "مكان الحفل",
    countdown: "العد التنازلي",
    confirm: "أكد حضورك",
    rsvpMessage: (first: string, second: string) =>
      `أهلاً! حابب أأكد حضوري لفرح ${first} و${second}.`,
  },
} as const;

type InvitationProps = {
  data: FloralToileInvitation;
  /** Override wording, e.g. for an engagement. */
  copy?: Partial<
    Record<"ceremony" | "reception" | "takesPlace" | "venueHeading", string>
  >;
  guest?: GuestBranding;
  calendarUrl: string;
};

export default function Invitation({
  data,
  copy,
  guest,
  calendarUrl,
}: InvitationProps) {
  const { couple, dateLabel, venue, parents } = data;
  const fullNames = data.fullNames ?? couple;
  const t = { ...COPY[data.lang], ...copy };
  const common = templateCopy(data.lang);
  const ar = data.lang === "ar";
  const shortDate = ar
    ? `${dateLabel.day} ${dateLabel.month} ${dateLabel.year}`
    : `${dateLabel.month} ${dateLabel.day}, ${dateLabel.year}`;

  return (
    <>
      {/* The cover card sits beside the page, not around it: opening it
          only flips the page's data-open, so the page never re-renders. */}
      <Opener
        names={couple}
        date={shortDate}
        invites={t.invites}
        openLabel={t.open}
      />
      <div className={styles.content} data-open="false" data-toile-content="">
        <div className={styles.root}>
          {/* Arch + ceremony: one section on one wallpaper. */}
          <section
            className={`${styles.wallpaper} ${styles.opening}`}
            aria-label={t.saveTheDate}
          >
            {/* Flowers fall through this section and stop at its bottom line. */}
            <FallingBlossoms pace={1.8} />
            <div className={styles.hero}>
              <div className={styles.arch}>
                <p
                  className={`${styles.kicker} ${styles.rise}`}
                  style={{ animationDelay: "250ms" }}
                >
                  {t.saveTheDate}
                </p>
                <h1 className={styles.archNames}>
                  <span
                    className={styles.rise}
                    style={{ animationDelay: "450ms" }}
                  >
                    {couple.first}
                  </span>
                  <span
                    className={`${styles.amp} ${styles.rise}`}
                    style={{ animationDelay: "650ms" }}
                  >
                    &amp;
                  </span>
                  <span
                    className={styles.rise}
                    style={{ animationDelay: "850ms" }}
                  >
                    {couple.second}
                  </span>
                </h1>
              </div>
            </div>

            {/* Ceremony */}
            <FadeIn className={styles.card}>
              <h2 className={styles.heading}>{t.ceremony}</h2>
              {parents ? (
                <div className={styles.parents}>
                  {[parents.first, parents.second].map((parent) => (
                    <p key={parent.name} className={styles.parent}>
                      {parent.title ? (
                        <span className={styles.parentTitle}>
                          {parent.title}
                        </span>
                      ) : null}
                      <span className={styles.parentName}>{parent.name}</span>
                    </p>
                  ))}
                </div>
              ) : null}
              <p className={styles.announce}>{data.announce}</p>
              <p className={styles.cardName}>{fullNames.first}</p>
              <p className={styles.role}>{t.groom}</p>
              <p className={styles.amp}>&amp;</p>
              <p className={styles.cardName}>{fullNames.second}</p>
              <p className={styles.role}>{t.bride}</p>
            </FadeIn>
          </section>

          {/* Gallery */}
          {data.gallery.length > 0 ? (
            <section className={styles.plain} aria-label={t.gallery}>
              <FadeIn as="h2" className={styles.heading}>
                {t.gallery}
              </FadeIn>
              <FadeIn delay={200}>
                <Carousel photos={data.gallery} lang={data.lang} />
              </FadeIn>
            </section>
          ) : null}

          {/* Reception */}
          <section
            className={`${styles.wallpaper} ${styles.cardSection}`}
            aria-label={t.reception}
          >
            <FadeIn className={styles.card}>
              <h2 className={styles.heading}>{t.reception}</h2>
              <p className={styles.subheading}>{t.takesPlace}</p>
              <p className={styles.venue}>{venue.name}</p>
              {venue.address ? (
                <p className={styles.address}>{venue.address}</p>
              ) : null}

              <p className={styles.timeRow}>
                <bdi>{data.timeLabel}</bdi>
                <span>{dateLabel.weekday}</span>
              </p>
              <div className={styles.dateRow}>
                <span className={styles.dateDay}>{dateLabel.day}</span>
                <span className={styles.dateSide}>
                  <span>{dateLabel.month}</span>
                  <span>{dateLabel.year}</span>
                </span>
              </div>

              <p className={styles.countdownLabel}>{t.countdown}</p>
              <CountdownLine
                start={data.start}
                lang={data.lang}
                className={styles.countdown}
              />

              <MonthCalendar
                start={data.start}
                title={`${dateLabel.month} ${dateLabel.year}`}
                lang={data.lang}
              />

              <div className={styles.actions}>
                <AddToCalendar
                  template={data.calendarId}
                  href={calendarUrl}
                  className={styles.textLink}
                >
                  <CalendarIcon className={styles.linkIcon} />
                  {common.addToCalendar}
                </AddToCalendar>
                {venue.mapUrl && !venue.mapQuery ? (
                  <a
                    href={venue.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.textLink}
                  >
                    <MapPinIcon className={styles.linkIcon} />
                    {common.openLocation}
                  </a>
                ) : null}
                {data.rsvp ? (
                  <a
                    href={whatsappUrl(
                      data.rsvp.whatsapp,
                      data.rsvp.message ??
                        t.rsvpMessage(couple.first, couple.second),
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.pill}
                  >
                    {t.confirm}
                  </a>
                ) : null}
              </div>
            </FadeIn>
          </section>

          {venue.mapQuery ? (
            <Location
              heading={t.venueHeading}
              venue={{ ...venue, mapQuery: venue.mapQuery }}
              lang={data.lang}
            />
          ) : null}

          {data.guestbook ? (
            <section
              className={`${styles.wallpaper} ${styles.cardSection}`}
              aria-label={data.lang === "ar" ? "دفتر التهاني" : "Guestbook"}
            >
              <FadeIn className={styles.card}>
                <Guestbook
                  whatsapp={data.guestbook.whatsapp}
                  couple={couple}
                  lang={data.lang}
                />
              </FadeIn>
            </section>
          ) : null}

          <StudioCredit
            className={styles.credit}
            guest={guest}
            lang={data.lang}
          />

          {data.music ? (
            <MusicPlayer
              src={data.music}
              lang={data.lang}
              look="equalizer"
              startEvent={OPEN_EVENT}
            />
          ) : null}
        </div>
      </div>
    </>
  );
}
