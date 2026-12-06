"use client";

import type { Review } from "@/data/reviews";
import type { InvitationPhoto } from "@/data/photos";
import type { InvitationVideo } from "@/data/videos";
import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";

const loadVideos = () => import("@/components/videos/VideosGallery");
const loadPhotos = () => import("@/components/photos/PhotosGallery");
const loadReviews = () => import("@/components/ReviewSlider");

type ReviewCopy = {
  rated: string;
  sentOn: { WhatsApp: string; Instagram: string };
  prev: string;
  next: string;
  pause: string;
  play: string;
};

/**
 * Renders the light fallback until the block nears the viewport, then loads
 * the interactive module. The heavy galleries stay out of the first load.
 */
function NearMount<P extends object>({
  fallback,
  componentProps,
  load,
  rootMargin = "480px",
}: {
  fallback: ReactNode;
  componentProps: P;
  load: () => Promise<{ default: ComponentType<P> }>;
  rootMargin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [Comp, setComp] = useState<ComponentType<P> | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    let cancelled = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        void load().then((mod) => {
          if (!cancelled) setComp(() => mod.default);
        });
      },
      { rootMargin },
    );
    io.observe(node);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [load, rootMargin]);

  return <div ref={ref}>{Comp ? <Comp {...componentProps} /> : fallback}</div>;
}

export function DeferredVideos({
  videos,
  fallback,
}: {
  videos: InvitationVideo[];
  fallback: ReactNode;
}) {
  return (
    <NearMount
      fallback={fallback}
      componentProps={{ videos }}
      load={loadVideos}
    />
  );
}

export function DeferredPhotos({
  photos,
  fallback,
}: {
  photos: InvitationPhoto[];
  fallback: ReactNode;
}) {
  return (
    <NearMount
      fallback={fallback}
      componentProps={{ photos, showFilters: false }}
      load={loadPhotos}
    />
  );
}

export function DeferredReviews({
  reviews,
  arabicClass,
  copy,
  fallback,
}: {
  reviews: Review[];
  arabicClass: string;
  copy: ReviewCopy;
  fallback: ReactNode;
}) {
  return (
    <NearMount
      fallback={fallback}
      componentProps={{ reviews, arabicClass, copy }}
      load={loadReviews}
    />
  );
}
