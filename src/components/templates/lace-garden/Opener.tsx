"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import BlurText from "./BlurText";
import { OPEN_EVENT } from "./events";
import TypeText from "./TypeText";
import styles from "./LaceGarden.module.css";

type OpenerProps = {
  title: string;
  hint: string;
  openLabel: string;
  envelope: string;
  garden: string;
};

/**
 * Cover: script title, the lace envelope, a typed hint and the garden.
 * Tapping the envelope starts the music and fades the cover away to the
 * lace heart behind it.
 */
export default function Opener({
  title,
  hint,
  openLabel,
  envelope,
  garden,
}: OpenerProps) {
  const [phase, setPhase] = useState<"idle" | "leave" | "gone">("idle");
  // The intro (title coming into focus, hint typing) waits for the fonts,
  // or it would play unseen, before the script font is on screen.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const go = () => {
      if (!cancelled) requestAnimationFrame(() => setReady(true));
    };
    // Never wait more than 2.5s on a slow font.
    const timer = window.setTimeout(go, 2500);
    document.fonts.ready.then(go, go);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Reveal the page (starts its entrance animations) without re-rendering it.
  useEffect(() => {
    if (phase !== "leave") return;
    document
      .querySelector("[data-lace-content]")
      ?.setAttribute("data-open", "true");
  }, [phase]);

  // No scrolling behind the cover.
  useEffect(() => {
    if (phase !== "idle") return;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div
      className={styles.opener}
      data-phase={phase}
      data-ready={ready}
      onTransitionEnd={(event) => {
        if (phase === "leave" && event.target === event.currentTarget)
          setPhase("gone");
      }}
    >
      <div className={styles.openerColumn}>
        <div className={styles.openerTop}>
          <h1 className={styles.openerTitle}>
            <BlurText text={title} pieceClassName={styles.blurPiece} />
          </h1>
          <button
            type="button"
            className={styles.envelope}
            aria-label={openLabel}
            onClick={() => {
              if (phase !== "idle") return;
              // Inside the tap, so phones let the music start.
              window.dispatchEvent(new Event(OPEN_EVENT));
              window.scrollTo({ top: 0 });
              setPhase("leave");
            }}
            >
            <Image
              src={envelope}
              alt=""
              width={1123}
              height={717}
              priority
              sizes="(max-width: 480px) 80vw, 384px"
              className={styles.envelopeImage}
            />
          </button>
          {/* The hint may be in another language than the page. */}
          <p className={styles.openerHint} dir="auto">
            <TypeText text={hint} speed={75} delay={150} active={ready} />
          </p>
        </div>
        <div
          className={styles.openerGarden}
          style={{ backgroundImage: `url("${garden}")` }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
