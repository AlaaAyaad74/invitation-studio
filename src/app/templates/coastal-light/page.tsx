import type { Metadata } from "next";
import CoastalLightView from "@/components/templates/coastal-light/View";
import { coastalLightInvitations } from "@/data/coastal-light";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Coastal Light",
  description: "Airy layouts inspired by seaside vows and soft horizons.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function CoastalLightTemplatePage() {
  return <CoastalLightView data={coastalLightInvitations[await getLang()]} />;
}
