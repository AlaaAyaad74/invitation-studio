"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView } from "@/hooks/useInView";
import { OPEN_EVENT } from "./events";
import styles from "./LaceGarden.module.css";

/**
 * Script heading that writes itself from left to right once the envelope
 * is open and the heading is on screen (it sits under the heart, so it
 * usually writes together with the heart's entrance).
 */
export default function WriteIn({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [opened, setOpened] = useState(false);
  const [seen, setSeen] = useState(false);

  // The page always mounts under the cover, before the envelope is tapped.
  useEffect(() => {
    const open = () => setOpened(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  useInView(ref, () => setSeen(true), { threshold: 0.4, once: true });

  return (
    // The clip sits on the inner span: a clipped element never counts as
    // "in view" for the observer watching the heading.
    <h2 ref={ref} className={styles.script} data-play={opened && seen}>
      <span className={styles.ink}>{children}</span>
    </h2>
  );
}
