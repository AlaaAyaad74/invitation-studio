import { preload } from "react-dom";
import { desertBloomFontClasses, desertBloomFontStyle } from "@/app/templates/desert-bloom/fonts";
import styles from "@/app/templates/desert-bloom/shell.module.css";
import theme from "@/app/templates/desert-bloom/theme.module.css";
import type { GuestBranding } from "@/components/templates/StudioCredit";
import ViewFrame from "@/components/templates/ViewFrame";
import Invitation from "@/components/templates/desert-bloom/Invitation";
import type { DesertBloomInvitation } from "@/data/desert-bloom";

export default function DesertBloomView({
  data,
  guest,
}: {
  data: DesertBloomInvitation;
  guest?: GuestBranding;
}) {
  preload(data.hero.poster, { as: "image", fetchPriority: "high" });
  const { couple, dateLabel } = data;

  return (
    <ViewFrame
      lang={data.lang}
      className={`${desertBloomFontClasses} ${theme.theme}`}
      style={desertBloomFontStyle(data.lang)}
    >
      <div className={styles.frame}>
        <aside className={styles.cover} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.coverVideo} src={data.hero.poster} alt="" />
          <div className={styles.coverVeil} />
          <div className={styles.coverCopy}>
            <p className={styles.coverKicker}>{data.intro}</p>
            <p className={styles.coverNames}>
              {couple.first}
              <span>&</span>
              {couple.second}
            </p>
            <p className={styles.coverDate}>
              {dateLabel.day} · {dateLabel.month} · {dateLabel.year}
            </p>
          </div>
        </aside>

        <main className={styles.stage}>
          <Invitation data={data} guest={guest} />
        </main>
      </div>
    </ViewFrame>
  );
}
