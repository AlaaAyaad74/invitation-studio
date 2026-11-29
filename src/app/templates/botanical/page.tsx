import type { Metadata } from "next";
import BotanicalView from "@/components/templates/botanical/View";
import { botanicalInvitations } from "@/data/botanical";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Botanical",
  description:
    "A botanical wedding invitation website template from Invitation Studio.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function BotanicalTemplatePage() {
  return <BotanicalView data={botanicalInvitations[await getLang()]} />;
}
