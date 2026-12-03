"use client";

import { useEffect, useRef, useState } from "react";
import type { MoonlitGateInvitation } from "@/data/moonlit-gate";
import styles from "./GateIntro.module.css";

type Phase = "closed" | "opening" | "leaving" | "gone";

const COPY = {
  en: { invited: "You are invited", tap: "Tap to open", open: "Open the gates" },
  ar: { invited: "انت معزوم", tap: "المس للفتح", open: "افتح البوابة" },
} as const;

/** Seconds into the clip where the light fills the frame: fade out here. */
const LEAVE_AT = 3.6;
/** Fallback when the clip cannot play at all. */
const FALLBACK_MS = 1400;

export default function GateIntro({
  data,
  onDone,
}: {
  data: MoonlitGateInvitation;
  onDone: () => void;
}) {
  const t = COPY[data.lang];
  const videoRef = useRef<HTMLVideoElement>(null);
  const phaseRef = useRef<Phase>("closed");
  const [phase, setPhase] = useState<Phase>("closed");

  const go = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  // Keep the page still behind the gates.
  useEffect(() => {
    if (phase === "gone") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "leaving") return;
    const id = window.setTimeout(() => {
      go("gone");
      onDone();
    }, 1100);
    return () => window.clearTimeout(id);
  }, [phase, onDone]);

  const leave = () => {
    if (phaseRef.current === "opening") go("leaving");
  };

  const open = () => {
    if (phaseRef.current !== "closed") return;
    go("opening");
    const video = videoRef.current;
    if (!video) {
      window.setTimeout(leave, FALLBACK_MS);
      return;
    }
    video.muted = true;
    video.play().catch(() => window.setTimeout(leave, FALLBACK_MS));
  };

  if (phase === "gone") return null;

  return (
    <div className={styles.overlay} data-phase={phase}>
      <div className={styles.frame}>
        <video
          ref={videoRef}
          className={styles.video}
          src={data.intro.video}
          poster={data.intro.poster}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onTimeUpdate={(event) => {
            if (event.currentTarget.currentTime >= LEAVE_AT) leave();
          }}
          onEnded={leave}
        />
      </div>

      <p className={styles.invited}>{t.invited}</p>

      <button
        type="button"
        className={styles.tapArea}
        onClick={open}
        aria-label={t.open}
        disabled={phase !== "closed"}
      >
        <span className={styles.pill}>{t.tap}</span>
      </button>

      <div className={styles.glow} aria-hidden="true" />
    </div>
  );
}
