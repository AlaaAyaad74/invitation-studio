import { heritageFontClasses, heritageFontStyle } from "@/app/templates/heritage-script/fonts";
import styles from "@/app/templates/heritage-script/shell.module.css";
import type { GuestBranding } from "@/components/templates/StudioCredit";
import ViewFrame from "@/components/templates/ViewFrame";
import Invitation from "@/components/templates/heritage-script/Invitation";
import type { HeritageInvitation } from "@/data/heritage-script";

export default function HeritageScriptView({
  data,
  copy,
  guest,
  calendarUrl,
}: {
  data: HeritageInvitation;
  /** Section wording, e.g. for an engagement instead of a wedding. */
  copy?: { section: string; heading: string };
  guest?: GuestBranding;
  calendarUrl?: string;
}) {
  const { couple, dateLabel } = data;

  return (
    <ViewFrame lang={data.lang} className={heritageFontClasses} style={heritageFontStyle(data.lang)}>
      <div className={styles.frame}>
        <aside className={styles.cover} aria-hidden="true">
          <p className={styles.monogram}>
            <span>{[...couple.first][0]}</span>
            <span className={styles.monogramAmp}>&</span>
            <span>{[...couple.second][0]}</span>
          </p>
          <p className={styles.coverCaption}>
            {dateLabel.day} {dateLabel.month} {dateLabel.year}
          </p>
        </aside>

        <main className={styles.stage}>
          <Invitation data={data} copy={copy} guest={guest} calendarUrl={calendarUrl} />
        </main>
      </div>
    </ViewFrame>
  );
}
