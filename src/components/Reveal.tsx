import type { CSSProperties, ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  style?: CSSProperties;
};

/**
 * Scroll-reveal wrapper with zero client JS. Modern browsers use CSS
 * animation-timeline: view(); others keep content visible (see globals.css).
 */
export default function Reveal({
  children,
  className = "",
  delayMs = 0,
  style,
}: RevealProps) {
  return (
    <div
      className={["reveal", className].filter(Boolean).join(" ")}
      style={{ "--reveal-delay": `${delayMs}ms`, ...style } as CSSProperties}
    >
      {children}
    </div>
  );
}
