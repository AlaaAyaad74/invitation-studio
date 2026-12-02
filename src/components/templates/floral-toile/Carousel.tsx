"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import type { GalleryPhoto } from "@/data/heritage-script";
import { templateCopy } from "@/data/template-copy";
import { useInView } from "@/hooks/useInView";
import type { Lang } from "@/lib/i18n";
import styles from "./FloralToile.module.css";

type CarouselProps = {
  photos: readonly GalleryPhoto[];
  lang: Lang;
  /** Time each photo stays in front while playing on its own. */
  interval?: number;
};

/** Finger travel (px) that moves the cards by one photo while dragging. */
const DRAG_STEP = 150;
/** Movement (px) before a touch counts as a drag, not a tap. */
const DRAG_START = 8;

/** Position of photo `i` relative to the front one, the shortest way round. */
function offsetOf(i: number, index: number, count: number) {
  let offset = i - index;
  if (offset > count / 2) offset -= count;
  if (offset < -count / 2) offset += count;
  return offset;
}

/**
 * 3D cover-flow: the front photo faces the guest, the next ones wait behind
 * it, smaller and turned away. Plays on its own; the cards follow a finger
 * while it drags.
 */
export default function Carousel({
  photos,
  lang,
  interval = 3500,
}: CarouselProps) {
  const common = templateCopy(lang);
  const count = photos.length;
  // `previous` lets a card that wraps round (far left to far right) jump
  // straight there instead of sweeping across the whole gallery.
  const [{ index, previous }, setPosition] = useState({
    index: 0,
    previous: 0,
  });
  const go = (next: number) =>
    setPosition((current) => ({
      index: ((next % count) + count) % count,
      previous: current.index,
    }));

  // Auto-advance while on screen, not while the guest holds or hovers it.
  // Any change of photo (auto or by hand) restarts the wait.
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  useInView(rootRef, setVisible, { threshold: 0.3 });

  useEffect(() => {
    if (!visible || held || count < 2) return;
    const id = window.setTimeout(
      () =>
        setPosition((current) => ({
          index: (current.index + 1) % count,
          previous: current.index,
        })),
      interval,
    );
    return () => window.clearTimeout(id);
  }, [index, visible, held, count, interval]);

  // Dragging: cards follow the finger, then settle on the nearest photo.
  const [drag, setDrag] = useState<number | null>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const dragged = useRef(false);

  function onPointerDown(event: PointerEvent) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointer.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    dragged.current = false;
  }

  function onPointerMove(event: PointerEvent) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (drag === null) {
      if (Math.abs(dx) < DRAG_START || Math.abs(dx) < Math.abs(dy)) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      dragged.current = true;
      setHeld(true);
    }
    setDrag(dx);
  }

  function onPointerEnd(event: PointerEvent) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    pointer.current = null;
    if (drag === null) return;
    const moved = -drag / DRAG_STEP;
    // A short flick is enough for one photo; longer drags go further.
    const steps =
      Math.abs(moved) < 0.2
        ? 0
        : Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved)));
    setDrag(null);
    setHeld(event.pointerType === "mouse");
    if (steps !== 0) go(index + steps);
  }

  if (count === 0) return null;

  const shift = drag === null ? 0 : drag / DRAG_STEP;

  return (
    <div
      ref={rootRef}
      className={styles.carousel}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <div
        className={styles.track}
        dir="ltr"
        data-dragging={drag !== null}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={(event) => {
          // The click that ends a drag must not pick a photo.
          if (!dragged.current) return;
          event.preventDefault();
          event.stopPropagation();
          dragged.current = false;
        }}
      >
        {photos.map((photo, i) => {
          const offset = offsetOf(i, index, count);
          const wrapped = Math.abs(offset - offsetOf(i, previous, count)) > 1.5;
          const position = offset + shift;
          const distance = Math.abs(position);
          return (
            <button
              key={photo.src}
              type="button"
              className={styles.slide}
              data-current={offset === 0}
              data-instant={wrapped}
              aria-label={common.showPhoto(i + 1)}
              aria-current={offset === 0 ? "true" : undefined}
              tabIndex={Math.abs(offset) > 1 ? -1 : 0}
              onClick={() => go(i)}
              style={
                {
                  "--offset": position,
                  "--distance": distance,
                  zIndex: 100 - Math.round(distance * 10),
                  // Front 1, neighbours 0.75, then fades out by two steps
                  // back, so a photo wrapping round is never seen jumping.
                  opacity:
                    distance <= 1
                      ? 1 - distance * 0.25
                      : Math.max(0, 0.75 * (2 - distance)),
                } as CSSProperties
              }
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                draggable={false}
                sizes="(max-width: 480px) 90vw, 420px"
                className={styles.slideImage}
                style={{ objectPosition: photo.focus ?? "50% 40%" }}
                // All photos load up front: none pops in mid-move.
                loading="eager"
              />
            </button>
          );
        })}
      </div>

      <div className={styles.dots} dir="ltr">
        {photos.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            className={styles.dot}
            data-active={i === index}
            aria-label={common.showPhoto(i + 1)}
            onClick={() => go(i)}
          />
        ))}
      </div>
    </div>
  );
}
