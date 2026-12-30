import type { Metadata } from "next";
import ElegantView from "@/components/templates/elegant/View";
import { elegantInvitations } from "@/data/elegant";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Elegant",
  description:
    "An elegant wedding invitation: a rose arch, a garden path, and an evening made of light.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function ElegantTemplatePage() {
  return <ElegantView data={elegantInvitations[await getLang()]} />;
}
