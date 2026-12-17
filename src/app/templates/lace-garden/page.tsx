import type { Metadata } from "next";
import { preload } from "react-dom";
import Invitation from "@/components/templates/lace-garden/Invitation";
import { LACE_ART } from "@/data/custom-couples/lace-garden";
import { laceGardenInvitations } from "@/data/lace-garden";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Lace Garden",
  description:
    "A lace envelope opens onto a watercolour garden, and a heart holds the date.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function LaceGardenPage() {
  const data = laceGardenInvitations[await getLang()];

  preload(LACE_ART.envelope, { as: "image", fetchPriority: "high" });

  return <Invitation data={data} />;
}
