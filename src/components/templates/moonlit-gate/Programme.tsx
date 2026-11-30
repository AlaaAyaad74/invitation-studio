import type { ReactNode } from "react";
import FadeIn from "@/components/templates/heritage-script/FadeIn";
import type { MoonlitGateInvitation, ProgrammeIcon } from "@/data/moonlit-gate";
import styles from "./Sections.module.css";

const COPY = {
  en: { kicker: "The programme", title: "How the evening unfolds" },
  ar: { kicker: "برنامج الليلة", title: "الليلة هتمشي كده" },
} as const;

const ICONS: Record<ProgrammeIcon, ReactNode> = {
  ring: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="14.5" r="6" />
      <path d="M9.5 6.5 12 3l2.5 3.5-2.5 2z" fill="currentColor" />
    </svg>
  ),
  sparkle: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" />
      <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
    </svg>
  ),
  dinner: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 8V6.5M10.5 6.5h3" strokeLinecap="round" />
    </svg>
  ),
  dance: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M9 18V5l11-2v13" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </svg>
  ),
};

export default function Programme({ data }: { data: MoonlitGateInvitation }) {
  const t = COPY[data.lang];

  return (
    <section className={styles.section} aria-label={t.kicker}>
      <FadeIn>
        <p className={styles.kicker}>{t.kicker}</p>
      </FadeIn>
      <FadeIn delay={150}>
        <h2 className={styles.title}>{t.title}</h2>
      </FadeIn>
      <ol className={styles.timeline}>
        {data.programme.map((item, index) => (
          <FadeIn as="li" key={item.time + item.title} className={styles.step} delay={250 + index * 150}>
            <span className={styles.stepTime}>{item.time}</span>
            <span className={styles.stepIcon} aria-hidden="true">
              {ICONS[item.icon]}
            </span>
            <span>
              <span className={styles.stepTitle}>{item.title}</span>
              {item.note ? <span className={styles.stepNote}>{item.note}</span> : null}
            </span>
          </FadeIn>
        ))}
      </ol>
    </section>
  );
}
