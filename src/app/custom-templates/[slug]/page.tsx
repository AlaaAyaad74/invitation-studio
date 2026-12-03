import FloralToileInvitation from "@/components/templates/floral-toile/Invitation";
import toileStyles from "@/components/templates/floral-toile/FloralToile.module.css";
import Invitation from "@/components/templates/heritage-script/Invitation";
import LaceGardenInvitation from "@/components/templates/lace-garden/Invitation";
import {
  customCouples,
  getCalendarUrl,
  getCouple,
  isExpired,
} from "@/data/custom-couples/couples";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import styles from "../../templates/heritage-script/shell.module.css";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/** Section wording per occasion (the template's own copy is for a wedding). */
const OCCASION = {
  wedding: {
    section: "تفاصيل الفرح",
    heading: "السهرة",
    event: "wedding",
  },
  engagement: {
    section: "تفاصيل الخطوبة",
    heading: "الخطوبة",
    event: "engagement",
  },
} as const;

/** Floral Toile wording for engagements (its own copy is for a wedding). */
const TOILE_ENGAGEMENT = {
  en: {
    ceremony: "Engagement info",
    reception: "Party info",
    takesPlace: "The engagement will take place at:",
    venueHeading: "Engagement venue",
  },
  ar: {
    ceremony: "تفاصيل الخطوبة",
    reception: "تفاصيل الحفل",
    takesPlace: "الخطوبة هتكون في:",
    venueHeading: "مكان الخطوبة",
  },
} as const;

export function generateStaticParams() {
  // Couples past their event day are not built; src/proxy.ts covers the rest.
  return customCouples
    .filter((customCouple) => !isExpired(customCouple))
    .map((customCouple) => ({ slug: customCouple.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const couple = getCouple(slug);
  if (!couple || isExpired(couple)) return { title: "Invitation" };

  if (couple.template === "lace-garden") {
    const { subtitle, details } = couple.invitation;
    return {
      title: couple.latinTitle,
      description: `${subtitle} ${details.weekday} ${details.date}.`,
      robots: { index: false, follow: true },
    };
  }

  const { first, second } = couple.latinNames;
  const { dateLabel } = couple.invitation;
  return {
    title: `${first} & ${second}`,
    description: `${first} and ${second} invite you to their ${OCCASION[couple.occasion].event} on ${dateLabel.day} ${dateLabel.month} ${dateLabel.year}.`,
    robots: { index: false, follow: true },
  };
}

export default async function CustomCoupleInvitationPage({
  params,
}: PageProps) {
  const { slug } = await params;
  const couple = getCouple(slug);
  if (!couple || isExpired(couple)) notFound();

  if (couple.template === "lace-garden") {
    return (
      <LaceGardenInvitation
        data={couple.invitation}
        guest={{ campaign: couple.slug, hidden: couple.hideBranding }}
      />
    );
  }

  if (couple.template === "floral-toile") {
    const data = couple.invitation;
    return (
      <div className={toileStyles.frame}>
        <aside className={toileStyles.cover} aria-hidden="true">
          <div className={toileStyles.coverArch}>
            <p className={toileStyles.coverKicker}>
              {data.lang === "ar" ? "احفظ الميعاد" : "Save the date"}
            </p>
            <p className={toileStyles.coverNames}>
              <span>{data.couple.first}</span>
              <span className={toileStyles.coverAmp}>&amp;</span>
              <span>{data.couple.second}</span>
            </p>
            <p className={toileStyles.coverDate}>
              {data.dateLabel.day} {data.dateLabel.month} {data.dateLabel.year}
            </p>
          </div>
        </aside>
        <main className={toileStyles.stage}>
          <FloralToileInvitation
            data={data}
            copy={
              couple.occasion === "engagement"
                ? TOILE_ENGAGEMENT[data.lang]
                : undefined
            }
            guest={{ campaign: couple.slug, hidden: couple.hideBranding }}
            calendarUrl={getCalendarUrl(couple)}
          />
        </main>
      </div>
    );
  }

  const data = couple.invitation;
  const { first, second } = data.couple;
  const { dateLabel } = data;
  const copy = OCCASION[couple.occasion];

  return (
    <div className={styles.frame}>
      <aside className={styles.cover} aria-hidden="true">
        <p className={styles.monogram}>
          <span>{first[0]}</span>
          <span className={styles.monogramAmp}>&</span>
          <span>{second[0]}</span>
        </p>
        <p className={styles.coverCaption}>
          {dateLabel.day} {dateLabel.month} {dateLabel.year}
        </p>
      </aside>

      <main className={styles.stage}>
        <Invitation
          data={data}
          copy={{ section: copy.section, heading: copy.heading }}
          guest={{ campaign: couple.slug, hidden: couple.hideBranding }}
          calendarUrl={getCalendarUrl(couple)}
        />
      </main>
    </div>
  );
}
