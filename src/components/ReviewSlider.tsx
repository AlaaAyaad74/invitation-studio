"use client";

import StarIcon from "@/components/icons/StarIcon";
import ReviewProof from "@/components/ReviewProof";
import type { Review } from "@/data/reviews";
import { useEffect, useRef, useState } from "react";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import { LuChevronLeft, LuChevronRight, LuPause, LuPlay } from "react-icons/lu";

const LOOP_MS = 26000;

type ReviewSliderProps = {
  reviews: Review[];
  arabicClass: string;
  copy: {
    rated: string;
    sentOn: { WhatsApp: string; Instagram: string };
    prev: string;
    next: string;
    pause: string;
    play: string;
  };
};

function Stars({ className = "h-3.5 w-3.5", label }: { className?: string; label: string }) {
  return (
    <span className="flex gap-0.5 text-gold" role="img" aria-label={label}>
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon key={i} className={`${className} fill-current`} />
      ))}
    </span>
  );
}

function initials(couple: string) {
  return couple
    .split(/&| و/)
    .map((name) => name.trim()[0])
    .join("&");
}

export default function ReviewSlider({ reviews, arabicClass, copy }: ReviewSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [manualPause, setManualPause] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const paused = manualPause || dialogOpen;
  const slides = [...reviews, ...reviews];

  useEffect(() => {
    const sync = () => setDialogOpen(document.querySelector('[role="dialog"]') !== null);
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { childList: true });
    return () => observer.disconnect();
  }, []);

  function nudge(direction: 1 | -1) {
    const animation = trackRef.current?.getAnimations()[0];
    if (!animation) return;
    const step = LOOP_MS / reviews.length;
    const current = Number(animation.currentTime ?? 0);
    animation.currentTime = (current + direction * step + LOOP_MS) % LOOP_MS;
  }

  return (
    <div className="mt-12" dir="ltr" role="region" aria-roledescription="carousel">
      <div className="review-viewport overflow-hidden py-3">
        <div
          ref={trackRef}
          className={`review-marquee flex w-max ${paused ? "is-paused" : ""}`}
          style={{ animationDuration: `${LOOP_MS}ms` }}
        >
          {slides.map((review, slideIndex) => {
            const isWhatsApp = review.platform === "WhatsApp";
            const PlatformIcon = isWhatsApp ? FaWhatsapp : FaInstagram;
            const clone = slideIndex >= reviews.length;

            return (
              <div
                key={`${review.id}-${slideIndex}`}
                aria-hidden={clone || undefined}
                className="review-slide px-2 md:px-3"
              >
                <figure className="relative flex h-full flex-col overflow-hidden bg-white p-6 shadow-[0_24px_50px_-32px_color-mix(in_srgb,var(--ink)_55%,transparent)] sm:p-7">
                  <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose/60 via-gold to-sage/70" />

                  <div className="flex items-center justify-between">
                    <span
                      aria-hidden
                      className="font-display text-7xl leading-[0.6] text-gold/50"
                    >
                      &ldquo;
                    </span>
                    <Stars label={copy.rated} />
                  </div>

                  <blockquote
                    lang="ar"
                    dir="rtl"
                    className={`${arabicClass} mt-5 flex-1 text-right text-2xl leading-[1.7] text-ink`}
                  >
                    {review.quote}
                  </blockquote>

                  <div className="mt-6">
                    <ReviewProof couple={review.couple} shots={review.shots} />
                  </div>

                  <figcaption className="mt-6 flex items-center gap-3 border-t border-ivory-deep pt-5">
                    <span
                      aria-hidden
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-ivory font-display text-base text-ink"
                    >
                      {initials(review.couple)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl leading-tight text-ink sm:text-2xl">
                        {review.couple}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
                        <PlatformIcon
                          aria-hidden
                          className={`h-3.5 w-3.5 ${isWhatsApp ? "text-[#25d366]" : "text-[#e1306c]"}`}
                        />
                        {copy.sentOn[review.platform]}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label={copy.prev}
          className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-ink transition hover:bg-white"
        >
          <LuChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setManualPause((value) => !value)}
          aria-pressed={manualPause}
          aria-label={manualPause ? copy.play : copy.pause}
          className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-ink transition hover:bg-white"
        >
          {manualPause ? <LuPlay className="h-4 w-4" /> : <LuPause className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label={copy.next}
          className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-ink transition hover:bg-white"
        >
          <LuChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
