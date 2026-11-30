"use client";

import { useRef, useState, type ReactNode } from "react";
import { useInView } from "@/hooks/useInView";
import styles from "./FlowerReveal.module.css";

/** Fades the flower art up each time it scrolls into view. */
export default function FlowerReveal({
  float = false,
  children,
}: {
  /** Keep a gentle float once it has appeared. */
  float?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  // Not `once`: it resets when fully off screen, so it plays again next time.
  useInView(ref, setShown, { threshold: 0.25 });

  return (
    <div
      ref={ref}
      className={styles.reveal}
      data-reveal="flower"
      data-shown={shown ? "true" : "false"}
      data-float={float ? "true" : "false"}
    >
      {children}
    </div>
  );
}
