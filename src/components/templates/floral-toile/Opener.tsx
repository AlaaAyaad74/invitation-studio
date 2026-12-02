"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Blossom, { seeded } from "./Blossom";
import { OPEN_EVENT } from "./events";
import FallingBlossoms from "./FallingBlossoms";
import styles from "./FloralToile.module.css";

type OpenerProps = {
  names: { first: string; second: string };
  date: string;
  invites: string;
  openLabel: string;
};

const random = seeded(31);

/** Flowers thrown out of the "Open" button: direction, distance, size. */
const BURST = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2 + random() * 0.5;
  const distance = 70 + random() * 150;
  return {
    dx: Math.cos(angle) * distance,
    // A little extra lift, so the cloud rises with the card.
    dy: Math.sin(angle) * distance - 40,
    size: 10 + random() * 16,
    spin: (random() - 0.5) * 540,
    delay: random() * 120,
    tone: ["#a3243b", "#c94f64", "#e7a1ad"][i % 3],
  };
});

/**
 * Cover card over the floral wallpaper. "Open" throws a burst of flowers,
 * fades the card away and starts the page's entrance animations (the tap
 * also unlocks the music). Small flowers fall behind the card.
 */
export default function Opener({
  names,
  date,
  invites,
  openLabel,
}: OpenerProps) {
  // idle -> pop (heart bursts, divider flower blooms) -> leave (card lifts
  // away, wallpaper fades), as on the reference invitation.
  const [phase, setPhase] = useState<"idle" | "pop" | "leave">("idle");
  const open = phase === "leave";
  const [gone, setGone] = useState(false);
  const flowerRef = useRef<HTMLSpanElement>(null);
  const [burst, setBurst] = useState<{ x: number; y: number } | null>(null);

  // Reveal the page (starts its entrance animations) without re-rendering it.
  useEffect(() => {
    if (!open) return;
    document
      .querySelector("[data-toile-content]")
      ?.setAttribute("data-open", "true");
  }, [open]);

  // No scrolling behind the cover.
  useEffect(() => {
    if (open) return;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, [open]);

  // After the pop, the card lifts away and flowers burst from the divider.
  useEffect(() => {
    if (phase !== "pop") return;
    const id = window.setTimeout(() => {
      const rect = flowerRef.current?.getBoundingClientRect();
      if (rect) {
        setBurst({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        });
      }
      setPhase("leave");
    }, 500);
    return () => window.clearTimeout(id);
  }, [phase]);

  // Remove the burst once its flowers have flown.
  useEffect(() => {
    if (!burst) return;
    const id = window.setTimeout(() => setBurst(null), 1800);
    return () => window.clearTimeout(id);
  }, [burst]);

  return (
    <>
      {gone ? null : (
        <div
          className={styles.opener}
          data-open={open}
          data-phase={phase}
          onTransitionEnd={(event) => {
            if (open && event.target === event.currentTarget) setGone(true);
          }}
        >
          <FallingBlossoms />
          <div className={styles.openerCard}>
            <span className={styles.openerHeart} aria-hidden="true">
              <svg viewBox="0 0 32 30">
                <path d="M16 29 3.6 16.6A8 8 0 0 1 15 5.3l1 1 1-1a8 8 0 0 1 11.4 11.3Z" />
              </svg>
            </span>
            <p className={styles.openerNames}>
              <span>{names.first}</span>
              <span className={styles.openerAmp}>&amp;</span>
              <span>{names.second}</span>
            </p>
            <span
              ref={flowerRef}
              className={styles.openerRule}
              aria-hidden="true"
            >
              <Blossom className={styles.openerRuleFlower} />
            </span>
            <p className={styles.openerDate}>{date}</p>
            <p className={styles.openerInvites}>{invites}</p>
            <button
              type="button"
              className={styles.openerButton}
              onClick={() => {
                if (phase !== "idle") return;
                // Inside the tap, so phones let the music start.
                window.dispatchEvent(new Event(OPEN_EVENT));
                setPhase("pop");
                window.scrollTo({ top: 0 });
              }}
              autoFocus
            >
              {openLabel}
            </button>
          </div>
        </div>
      )}

      {burst ? (
        <div
          className={styles.burst}
          style={{ left: burst.x, top: burst.y }}
          aria-hidden="true"
        >
          {BURST.map((piece, i) => (
            <Blossom
              key={i}
              className={styles.burstFlower}
              style={
                {
                  width: piece.size,
                  height: piece.size,
                  color: piece.tone,
                  animationDelay: `${piece.delay}ms`,
                  "--dx": `${piece.dx}px`,
                  "--dy": `${piece.dy}px`,
                  "--spin": `${piece.spin}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ) : null}
    </>
  );
}
