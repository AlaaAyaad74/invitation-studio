"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Lang } from "@/lib/i18n";
import { OPEN_EVENT } from "./events";
import styles from "./LaceGarden.module.css";

/** Per bar: tallest stretch (x the base height) and its own beat (ms). */
const BARS = [
  { peak: 0.8, beat: 620 },
  { peak: 1, beat: 480 },
  { peak: 0.9, beat: 700 },
];

/**
 * Frosted round play/pause button under the lace heart, with sound bars on
 * both sides: dots while paused, dancing bars while playing. The envelope
 * tap starts it (phones only allow sound inside a tap).
 */
export default function HeroMusic({ src, lang }: { src: string; lang: Lang }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const ar = lang === "ar";

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const start = () => {
      audio.play().catch(() => setPlaying(false));
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    window.addEventListener(OPEN_EVENT, start);
    audio.addEventListener("playing", onPlay);
    audio.addEventListener("pause", onPause);
    return () => {
      window.removeEventListener(OPEN_EVENT, start);
      audio.removeEventListener("playing", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, [src]);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }

  const bars = (side: "start" | "end") => (
    <span className={styles.musicBars} data-side={side} aria-hidden="true">
      {(side === "start" ? [...BARS].reverse() : BARS).map((bar, i) => (
        <span
          key={i}
          style={
            {
              "--peak": bar.peak,
              animationDuration: `${bar.beat}ms`,
              animationDelay: `${-i * 170}ms`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );

  return (
    <div className={styles.music} data-playing={playing}>
      <audio ref={audioRef} src={src} loop preload="none" playsInline />
      {bars("start")}
      <button
        type="button"
        className={styles.musicButton}
        onClick={toggle}
        aria-pressed={playing}
        aria-label={ar ? (playing ? "وقّف الموسيقى" : "شغّل الموسيقى") : playing ? "Pause music" : "Play music"}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {playing ? <path d="M8 6h3v12H8zM13 6h3v12h-3z" /> : <path d="M8.5 5.5v13l10-6.5z" />}
        </svg>
      </button>
      {bars("end")}
    </div>
  );
}
