import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvitationView from "@/components/templates/InvitationView";
import { requireAdmin } from "@/lib/admin-auth";
import { buildFromRequest, getRequest } from "@/lib/invites/requests";

type PageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

/** The request rendered exactly as guests will see it. */
export default async function AdminPreviewPage({ params }: PageProps) {
  await requireAdmin();
  const { id } = await params;
  const request = await getRequest(id);
  if (!request) notFound();

  return (
    <InvitationView
      built={buildFromRequest(request)}
      guest={{ campaign: request.slug ?? "preview", hidden: request.hideBranding }}
    />
  );
}
