import type { Metadata } from "next";
import { preload } from "react-dom";
import Invitation from "@/components/templates/moonlit-gate/Invitation";
import { moonlitGateInvitations } from "@/data/moonlit-gate";
import { getLang } from "@/lib/i18n-server";
import styles from "./shell.module.css";

export const metadata: Metadata = {
  title: "Moonlit Gate",
  description:
    "Open the garden gates, lift the veil, and release a lantern: a midnight-blue wedding invitation.",
  robots: {
    index: false,
    follow: true,
  },
};

export default async function MoonlitGatePage() {
  const data = moonlitGateInvitations[await getLang()];
  const { couple, dateLabel } = data;

  preload(data.intro.poster, { as: "image", fetchPriority: "high" });

  return (
    <div className={styles.frame}>
      <aside className={styles.cover} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={data.intro.poster} alt="" className={styles.coverImage} loading="lazy" />
        <div className={styles.coverShade} />
        <div className={styles.coverText}>
          <p className={styles.coverNames}>
            {couple.first} <span>&</span> {couple.second}
          </p>
          <p className={styles.coverCaption}>
            {dateLabel.day} {dateLabel.month} {dateLabel.year}
          </p>
        </div>
      </aside>

      <main className={styles.stage}>
        <Invitation data={data} />
      </main>
    </div>
  );
}
