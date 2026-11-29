import type { Metadata } from "next";
import DesertBloomView from "@/components/templates/desert-bloom/View";
import { desertBloomInvitations } from "@/data/desert-bloom";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Desert Bloom",
  description:
    "Lace, wax seal, and peach roses, a warm, interactive wedding invitation.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function DesertBloomPage() {
  return <DesertBloomView data={desertBloomInvitations[await getLang()]} />;
}
