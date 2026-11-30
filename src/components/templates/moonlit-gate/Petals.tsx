import type { CSSProperties } from "react";
import styles from "./Petals.module.css";

// Fixed values (not Math.random) so server and client markup match.
const PETALS = [
  { x: 5, size: 7, dur: 16, delay: -3, sway: 30 },
  { x: 16, size: 5, dur: 21, delay: -12, sway: -24 },
  { x: 27, size: 8, dur: 18, delay: -7, sway: 36 },
  { x: 39, size: 5, dur: 23, delay: -16, sway: -20 },
  { x: 52, size: 6, dur: 17, delay: -10, sway: 28 },
  { x: 63, size: 8, dur: 20, delay: -2, sway: -34 },
  { x: 74, size: 5, dur: 19, delay: -14, sway: 26 },
  { x: 86, size: 7, dur: 22, delay: -6, sway: -30 },
  { x: 94, size: 5, dur: 18, delay: -18, sway: 22 },
];

/** Small ivory petals drifting down over the invitation column. */
export default function Petals() {
  return (
    <div className={styles.layer} aria-hidden="true">
      {PETALS.map((petal, index) => (
        <span
          key={index}
          className={styles.fall}
          style={
            {
              "--x": `${petal.x}%`,
              "--dur": `${petal.dur}s`,
              "--delay": `${petal.delay}s`,
              "--sway": `${petal.sway}px`,
            } as CSSProperties
          }
        >
          <i className={styles.petal} style={{ width: petal.size, height: petal.size * 1.3 }} />
        </span>
      ))}
    </div>
  );
}
