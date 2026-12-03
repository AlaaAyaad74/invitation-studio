import FloralToileInvitation from "@/components/templates/floral-toile/Invitation";
import toileStyles from "@/components/templates/floral-toile/FloralToile.module.css";
import Invitation from "@/components/templates/heritage-script/Invitation";
import LaceGardenInvitation from "@/components/templates/lace-garden/Invitation";
import InvitationView from "@/components/templates/InvitationView";
import {
  customCouples,
  getCalendarUrl,
  getCouple,
  isExpired,
} from "@/data/custom-couples/couples";
import { googleCalendarUrl } from "@/lib/calendar";
import { invitationEvent } from "@/lib/invites/build";
import { buildFromRequest, getInviteBySlug } from "@/lib/invites/requests";
import { coupleTitle } from "@/lib/invites/schema";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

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
  const robots = { index: false, follow: true };

  // Hand-made couples first; any other slug may be an approved /create request.
  const couple = getCouple(slug);
  if (couple && isExpired(couple)) return { title: "Invitation" };

  if (couple?.template === "lace-garden") {
    const { subtitle, details } = couple.invitation;
    return {
      title: couple.latinTitle,
      description: `${subtitle} ${details.weekday} ${details.date}.`,
      robots: { index: false, follow: true },
    };
  }

  const invite = await getInviteBySlug(slug);
  if (!invite) return { title: "Invitation", robots };
  const { dateLabel } = buildFromRequest(invite).data;
  const names = coupleTitle(invite.form.couple);
  const when = `${dateLabel.day} ${dateLabel.month} ${dateLabel.year}`;
  return {
    title: names,
    description:
      invite.form.lang === "ar"
        ? `${names} يتشرفان بدعوتكم لحضور ${invite.form.occasion === "engagement" ? "حفل الخطوبة" : "حفل الزفاف"} يوم ${when}.`
        : `${names} invite you to their ${invite.form.occasion} on ${when}.`,
    robots,
  };
}

export default async function CustomCoupleInvitationPage({
  params,
}: PageProps) {
  const { slug } = await params;

  // Hand-made couples in couples.ts. A slug that isn't one of them may be
  // an approved /create request (below), so don't 404 here.
  const couple = getCouple(slug);
  if (couple && isExpired(couple)) notFound();

  if (couple?.template === "lace-garden") {
    return (
      <LaceGardenInvitation
        data={couple.invitation}
        guest={{ campaign: couple.slug, hidden: couple.hideBranding }}
      />
    );
  }

  if (couple?.template === "floral-toile") {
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

  // Customer requests approved in /admin.
  const invite = await getInviteBySlug(slug);
  if (!invite?.slug) notFound();
  const built = buildFromRequest(invite);

  return (
    <InvitationView
      built={built}
      guest={{ campaign: invite.slug, hidden: invite.hideBranding }}
      calendarUrl={googleCalendarUrl(invitationEvent(built, invite.form.occasion))}
    />
  );
}
