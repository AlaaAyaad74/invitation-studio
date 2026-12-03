"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import FadeIn from "@/components/templates/heritage-script/FadeIn";
import type { MoonlitGateInvitation } from "@/data/moonlit-gate";
import { templateCopy } from "@/data/template-copy";
import sections from "./Sections.module.css";
import styles from "./MoonGallery.module.css";

const COPY = {
  en: { kicker: "Our moments", title: "Under the same moon" },
  ar: { kicker: "لحظاتنا", title: "تحت نفس القمر" },
} as const;

/** Couple photos: a swipeable row of arched frames, tap for full screen. */
export default function MoonGallery({ data }: { data: MoonlitGateInvitation }) {
  const t = COPY[data.lang];
  const common = templateCopy(data.lang);
  const photos = data.gallery;
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  // The card nearest the middle of the track is the current one.
  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const box = track.getBoundingClientRect();
    const middle = box.left + box.width / 2;
    let best = 0;
    let bestDistance = Infinity;
    Array.from(track.children).forEach((card, index) => {
      const r = card.getBoundingClientRect();
      const distance = Math.abs(r.left + r.width / 2 - middle);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    setCurrent(best);
  };

  const goTo = (index: number) => {
    const card = trackRef.current?.children[index] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };

  const count = photos.length;
  const step = (delta: number) =>
    setOpen((index) => (index === null ? index : (index + delta + count) % count));

  // Full-screen view: Escape / arrows, and keep the page still behind it.
  useEffect(() => {
    if (open === null) return;
    const rtl = data.lang === "ar";
    const move = (delta: number) =>
      setOpen((index) => (index === null ? index : (index + delta + count) % count));
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
      if (event.key === "ArrowRight") move(rtl ? -1 : 1);
      if (event.key === "ArrowLeft") move(rtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = previous;
    };
  }, [open, count, data.lang]);

  const onTouchStart = (event: TouchEvent) => {
    touchX.current = event.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (event: TouchEvent) => {
    const start = touchX.current;
    touchX.current = null;
    const end = event.changedTouches[0]?.clientX;
    if (start === null || end === undefined || Math.abs(end - start) < 40) return;
    const forward = end < start;
    step((data.lang === "ar" ? !forward : forward) ? 1 : -1);
  };

  if (photos.length === 0) return null;
  const shown = open === null ? null : photos[open];

  return (
    <section className={`${sections.section} ${styles.section}`} aria-label={common.couplePhotos}>
      <FadeIn>
        <p className={sections.kicker}>{t.kicker}</p>
      </FadeIn>
      <FadeIn delay={150}>
        <h2 className={styles.title}>{t.title}</h2>
      </FadeIn>

      <FadeIn delay={300}>
        <div ref={trackRef} className={styles.track} onScroll={onScroll}>
          {photos.map((photo, index) => (
            <button
              key={photo.src}
              type="button"
              className={styles.card}
              data-current={index === current ? "true" : "false"}
              aria-label={common.openPhoto(photo.alt)}
              onClick={() => (index === current ? setOpen(index) : goTo(index))}
            >
              <span className={styles.frame}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} alt={photo.alt} loading="lazy" className={styles.photo} />
              </span>
            </button>
          ))}
        </div>

        <div className={styles.dots}>
          {photos.map((photo, index) => (
            <button
              key={photo.src}
              type="button"
              className={styles.dot}
              data-current={index === current ? "true" : "false"}
              aria-label={common.showPhoto(index + 1)}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
      </FadeIn>

      {shown ? (
        <div
          className={styles.viewer}
          role="dialog"
          aria-modal="true"
          aria-label={shown.alt}
          onClick={() => setOpen(null)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={shown.src}
            src={shown.src}
            alt={shown.alt}
            className={styles.full}
            onClick={(event) => event.stopPropagation()}
          />
          <button type="button" className={styles.close} aria-label={common.close} onClick={() => setOpen(null)}>
            <span aria-hidden="true">×</span>
          </button>
          {photos.length > 1 ? (
            <>
              <button
                type="button"
                className={`${styles.nav} ${styles.prev}`}
                aria-label={common.previousPhoto}
                onClick={(event) => {
                  event.stopPropagation();
                  step(-1);
                }}
              >
                <span aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`${styles.nav} ${styles.next}`}
                aria-label={common.nextPhoto}
                onClick={(event) => {
                  event.stopPropagation();
                  step(1);
                }}
              >
                <span aria-hidden="true" />
              </button>
              <p className={styles.count} aria-hidden="true">
                {(open ?? 0) + 1} / {photos.length}
              </p>
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
