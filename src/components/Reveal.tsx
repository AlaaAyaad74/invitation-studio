"use client";

import { useInView } from "@/hooks/useInView";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  style?: CSSProperties;
};

/**
 * Scroll-reveal wrapper. Uses IntersectionObserver so content always becomes
 * visible — CSS view() timelines can stay stuck at opacity 0 on mobile,
 * especially under content-visibility: auto sections.
 */
export default function Reveal({
  children,
  className = "",
  delayMs = 0,
  style,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useInView(ref, () => setRevealed(true), {
    threshold: 0.08,
    rootMargin: "0px 0px -6% 0px",
    once: true,
  });

  return (
    <div
      ref={ref}
      className={["reveal", className].filter(Boolean).join(" ")}
      data-revealed={revealed ? "true" : undefined}
      style={{ "--reveal-delay": `${delayMs}ms`, ...style } as CSSProperties}
    >
      {children}
    </div>
  );
}
