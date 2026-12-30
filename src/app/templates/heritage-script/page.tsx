import type { Metadata } from "next";
import HeritageScriptView from "@/components/templates/heritage-script/View";
import { heritageInvitations } from "@/data/heritage-script";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Heritage Script",
  description:
    "A crimson formal wedding invitation: calligraphy, gold, and evening light.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function HeritageScriptPage() {
  return <HeritageScriptView data={heritageInvitations[await getLang()]} />;
}
