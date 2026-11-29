import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvitationView from "@/components/templates/InvitationView";
import { buildInvitation } from "@/lib/invites/build";
import { getDraft } from "@/lib/invites/requests";

type PageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

/** A customer's unsent form, shown inside the /create preview frame. */
export default async function DraftPreviewPage({ params }: PageProps) {
  const { id } = await params;
  const form = await getDraft(id);
  if (!form) notFound();

  return (
    <InvitationView
      built={buildInvitation(form, "preview")}
      guest={{ campaign: "preview" }}
    />
  );
}
