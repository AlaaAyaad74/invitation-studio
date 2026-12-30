"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { siteConfig } from "@/lib/site";
import { useDeferredVideo } from "@/hooks/useDeferredVideo";
import {
  contactCopy,
  contactLinkProps,
  startingPriceAmount,
} from "@/lib/contact";
import { HERO_POSTER_SRC } from "@/lib/hero";

const COPY = {
  en: {
    brand: "Invitation Studio",
    title: "Wedding invitation websites that feel like the day itself.",
    lead: "Browse invitation websites, photos, and films, then make them yours, or let us craft a custom site with your couple logo and story.",
    templates: "View templates",
    custom: "Custom services",
  },
  ar: {
    brand: "استوديو الدعوات",
    title: "مواقع دعوات أفراح فيها إحساس يومكم المميز.",
    lead: "اتفرجوا على مواقع الدعوات والصور والفيديوهات وخلّوها بتاعتكم، أو سيبونا نعملكم موقع مخصوص بلوجو وقصة تشبهكم.",
    templates: "اتفرج على التصميمات",
    custom: "تصميم مخصوص",
  },
} as const;

export default function Hero() {
  const lang = useLang();
  const t = COPY[lang];
  const price = contactCopy[lang];
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Poster only until the visitor scrolls or taps, or 10s pass. Save-Data
  // and slow connections never fetch the film.
  const loadVideo = useDeferredVideo({
    skipOnSlowNetwork: true,
    afterLoadMs: 10000,
    onInteraction: true,
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !loadVideo) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "true");

    const tryPlay = () => {
      const attempt = video.play();
      if (attempt) attempt.catch(() => {});
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") tryPlay();
    };

    tryPlay();
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) video.load();

    video.addEventListener("loadeddata", tryPlay);
    video.addEventListener("canplay", tryPlay);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", tryPlay);
    window.addEventListener("touchstart", tryPlay, {
      once: true,
      passive: true,
    });

    return () => {
      video.removeEventListener("loadeddata", tryPlay);
      video.removeEventListener("canplay", tryPlay);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", tryPlay);
      window.removeEventListener("touchstart", tryPlay);
    };
  }, [loadVideo]);

  const reveal = () => {
    const video = videoRef.current;
    if (!video || video.paused || video.currentTime < 0.2) return;
    setPlaying(true);
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink"
    >
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        // No poster= — the Image below is the LCP still. A video poster would
        // fetch the same WebP a second time.
        autoPlay
        muted
        loop
        playsInline
        preload={loadVideo ? "auto" : "none"}
        src={loadVideo ? "/videos/hero-video.mp4" : undefined}
        onPlaying={reveal}
        onTimeUpdate={reveal}
      />
      <Image
        src={HERO_POSTER_SRC}
        alt=""
        aria-hidden="true"
        fill
        // Same URL as react-dom preload() in page.tsx — do not send through /_next/image.
        unoptimized
        sizes="100vw"
        className={`pointer-events-none object-cover transition-opacity duration-700 ${
          playing ? "opacity-0" : "opacity-100"
        }`}
      />

      <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/22 to-ink/10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_32%,color-mix(in_srgb,var(--ink)_28%,transparent)_100%)]" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-3 pb-16 pt-32 sm:px-8 sm:pb-24">
        <p className="font-display text-4xl leading-[0.95] font-normal tracking-[0.04em] text-white sm:text-6xl md:text-7xl">
          {t.brand}
        </p>
        <h1 className="mt-5 max-w-xl font-display text-2xl leading-snug font-normal text-white/95 sm:text-3xl md:text-4xl">
          <span className="sr-only">{lang === "ar" ? t.brand : siteConfig.name}. </span>
          {t.title}
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-white/80 sm:text-lg">
          {t.lead}
        </p>
        <div className="animate-fade-up delay-3 mt-8 flex flex-wrap gap-3">
          <a
            href="#templates"
            className="bg-white px-6 py-3 text-sm tracking-wide text-ink transition hover:bg-ivory"
          >
            {t.templates}
          </a>
          <a
            {...contactLinkProps()}
            className="border border-white/50 px-6 py-3 text-sm tracking-wide text-white transition hover:bg-white/10"
          >
            {t.custom}
          </a>
        </div>
        {/* Price pill: pulsing dot, breathing gold glow, light sweep and a
            shine on the amount, all looping (still with reduced motion). */}
        <div className="animate-fade-up delay-3 mt-5">
          <p className="price-pill relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-gold/60 bg-ink/35 py-2 pe-4 ps-3.5 text-sm tracking-wide text-white/90 backdrop-blur-md">
            <span aria-hidden className="relative flex h-2.5 w-2.5">
              <span className="absolute inset-0 rounded-full bg-gold opacity-75 motion-safe:animate-ping" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-gold" />
            </span>
            <span>{price.pricesFrom}</span>
            <span className="price-shine font-display text-2xl leading-none font-semibold [font-variant-numeric:lining-nums]">
              {startingPriceAmount}
              <span className="ms-1 text-sm tracking-[0.18em]">{price.currency}</span>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
