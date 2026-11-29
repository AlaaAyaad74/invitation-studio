import HeritageScriptView from "@/components/templates/heritage-script/View";
import InvitationView from "@/components/templates/InvitationView";
import {
  customCouples,
  getCalendarUrl,
  getCouple,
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

export function generateStaticParams() {
  return customCouples.map((customCouple) => ({ slug: customCouple.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const robots = { index: false, follow: true };

  const couple = getCouple(slug);
  if (couple) {
    const { first, second } = couple.latinNames;
    const { dateLabel } = couple.invitation;
    return {
      title: `${first} & ${second}`,
      description: `${first} and ${second} invite you to their ${OCCASION[couple.occasion].event} on ${dateLabel.day} ${dateLabel.month} ${dateLabel.year}.`,
      robots,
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

export default async function CustomCoupleInvitationPage({ params }: PageProps) {
  const { slug } = await params;

  // Hand-made couples in couples.ts.
  const couple = getCouple(slug);
  if (couple) {
    const copy = OCCASION[couple.occasion];
    return (
      <HeritageScriptView
        data={couple.invitation}
        copy={{ section: copy.section, heading: copy.heading }}
        guest={{ campaign: couple.slug, hidden: couple.hideBranding }}
        calendarUrl={getCalendarUrl(couple)}
      />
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
