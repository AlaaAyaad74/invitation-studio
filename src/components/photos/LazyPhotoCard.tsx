"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import ShareButton from "@/components/ShareButton";
import {
  getPhotoSharePath,
  photoTitle,
  type InvitationPhoto,
} from "@/data/photos";

const ASPECTS = [
  "aspect-[3/4]",
  "aspect-[4/5]",
  "aspect-[2/3]",
  "aspect-[3/5]",
] as const;

type LazyPhotoCardProps = {
  photo: InvitationPhoto;
  onClick: () => void;
  index?: number;
};

export default function LazyPhotoCard({
  photo,
  onClick,
  index = 0,
}: LazyPhotoCardProps) {
  const [shouldLoad, setShouldLoad] = useState(index < 6);
  const [isLoaded, setIsLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const aspect = ASPECTS[index % ASPECTS.length];
  const lang = useLang();
  const title = photoTitle(photo, lang);
  const t =
    lang === "ar"
      ? {
          alt: `صورة دعوة ${title}`,
          isNew: "جديد",
        }
      : {
          alt: `${title} invitation photo`,
          isNew: "New",
        };

  useEffect(() => {
    const node = containerRef.current;
    if (!node || shouldLoad) return;

    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setShouldLoad(true);
      },
      { rootMargin: "120px" },
    );

    loadObserver.observe(node);
    return () => loadObserver.disconnect();
  }, [shouldLoad]);

  return (
    <div
      ref={containerRef}
      className="photo-reveal relative mb-2 sm:mb-3 w-full cursor-zoom-in break-inside-avoid overflow-hidden bg-ivory-deep"
      style={
        {
          "--reveal-delay": `${(index % 4) * 80}ms`,
        } as CSSProperties
      }
      onClick={onClick}
    >
      {isLoaded ? null : (
        <div aria-hidden className={`image-skeleton w-full ${aspect}`} />
      )}
      {shouldLoad ? (
        <Image
          src={photo.image}
          alt={t.alt}
          width={900}
          height={1200}
          sizes="(min-width: 640px) 33vw, 50vw"
          // Masonry reorders cards; eager-load a wider first batch for LCP.
          loading={index < 8 ? "eager" : "lazy"}
          fetchPriority={index < 4 ? "high" : "auto"}
          preload={index < 2}
          quality={60}
          className={`w-full object-cover transition duration-300 hover:scale-105 ${
            isLoaded || index < 2
              ? "relative h-auto opacity-100"
              : "absolute inset-0 h-full opacity-0"
          }`}
          onLoad={() => setIsLoaded(true)}
        />
      ) : null}
      {photo.isNew ? (
        <span className="pointer-events-none absolute start-2.5 top-2.5 z-10 bg-rose px-2 py-1 text-[10px] tracking-[0.16em] text-white uppercase shadow-[0_8px_18px_-10px_rgba(0,0,0,0.55)]">
          {t.isNew}
        </span>
      ) : null}
      <ShareButton
        title={title}
        path={getPhotoSharePath(photo.id)}
        message={t.alt}
      />
    </div>
  );
}
