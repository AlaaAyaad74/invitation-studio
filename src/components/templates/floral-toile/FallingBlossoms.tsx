import type { CSSProperties } from "react";
import Blossom, { seeded } from "./Blossom";
import styles from "./FloralToile.module.css";

const random = seeded(7);

/** Fixed layout for the falling flowers: lane, size, speed, delay, sway. */
const FLOWERS = Array.from({ length: 16 }, () => ({
  left: random() * 100,
  size: 9 + random() * 12,
  duration: 9 + random() * 9,
  delay: -random() * 18,
  sway: 18 + random() * 40,
  spin: (random() > 0.5 ? 1 : -1) * (180 + random() * 360),
  tone: random() > 0.45 ? "#e7a1ad" : "#c94f64",
  opacity: 0.55 + random() * 0.4,
}));

/**
 * Small blossoms drifting down inside their section (which must be
 * positioned): they fall to its bottom edge and no further. Decorative.
 * `pace` stretches the fall for tall sections.
 */
export default function FallingBlossoms({ pace = 1 }: { pace?: number }) {
  return (
    <div className={styles.falling} aria-hidden="true">
      {FLOWERS.map((flower, i) => (
        <span
          key={i}
          className={styles.fallLane}
          style={
            {
              left: `${flower.left}%`,
              animationDuration: `${flower.duration * pace}s`,
              animationDelay: `${flower.delay * pace}s`,
              "--sway": `${flower.sway}px`,
            } as CSSProperties
          }
        >
          <Blossom
            className={styles.fallFlower}
            style={
              {
                width: flower.size,
                height: flower.size,
                color: flower.tone,
                opacity: flower.opacity,
                animationDuration: `${flower.duration / 3}s`,
                "--spin": `${flower.spin}deg`,
              } as CSSProperties
            }
          />
        </span>
      ))}
    </div>
  );
}
