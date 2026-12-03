import type { CSSProperties } from "react";

/** Small five-petal flower, filled with `currentColor`. */
export default function Blossom({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="-12 -12 24 24"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse
          key={angle}
          cx="0"
          cy="-5.6"
          rx="3.9"
          ry="5.8"
          fill="currentColor"
          transform={`rotate(${angle})`}
        />
      ))}
      <circle r="2.4" fill="#fff6e8" opacity="0.85" />
    </svg>
  );
}

/**
 * Deterministic pseudo-random numbers, so the server and the browser draw
 * the same flowers (no hydration mismatch).
 */
export function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}
