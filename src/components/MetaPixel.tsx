"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { templates } from "@/data/templates";
import {
  META_PIXEL_ID,
  getContactChannel,
  getGuestInvitation,
  isMetaPixelEnabled,
  trackContact,
  trackCustom,
  trackLead,
  trackPageView,
  trackViewContent,
} from "@/lib/metaPixel";

// Survives React StrictMode's double effect run and re-mounts, so each path
// change fires exactly one PageView. null = the first page, whose PageView the
// base code below already sent.
let lastPageViewPath: string | null = null;
let lastPageEventPath: string | null = null;

/** Template demo pages (/templates/<slug>) by path, for ViewContent. */
const templateByHref = new Map(
  templates.filter((t) => t.href).map((t) => [t.href as string, t.title]),
);

/** Events tied to opening a page: template previews and guest invitations. */
function trackPageEvents(pathname: string) {
  const guest = getGuestInvitation(pathname);
  if (guest) {
    trackCustom("InvitationGuestView", { template_name: guest.templateName });
    return;
  }
  const templateName = templateByHref.get(pathname.replace(/\/$/, ""));
  if (templateName) trackViewContent(templateName, "template");
}

/**
 * Contact / Lead on outbound links, through one delegated listener so the
 * (mostly server-rendered) components keep their markup unchanged.
 * A link gets Lead when it carries data-meta-lead="<service name>", and
 * data-meta-content-name / data-meta-content-category add content_name /
 * content_category to its Contact event.
 * data-meta-cta marks our own contact buttons (see lib/contact.ts).
 */
function onDocumentClick(event: MouseEvent) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const link = target.closest<HTMLAnchorElement>("a[href]");
  if (!link) return;

  const pathname = window.location.pathname;
  // Guest invitation pages: no sales events (trackEvent also enforces this).
  if (getGuestInvitation(pathname)) return;

  const channel = getContactChannel(link.href);
  const isOurCta = link.dataset.metaCta !== undefined;
  // Other WhatsApp links on template demos are the sample couple's RSVP, not us.
  const isDemoRsvp =
    !isOurCta && channel === "whatsapp" && pathname.startsWith("/templates/");
  if (channel && !isDemoRsvp) {
    trackContact(channel, link.dataset.metaContentName, link.dataset.metaContentCategory);
  }

  const leadService = link.dataset.metaLead;
  if (leadService) trackLead(leadService);
}

const PIXEL_SRC = "https://connect.facebook.net/en_US/fbevents.js";
const PIXEL_DELAY_MS = 20000;

/** Queue events without downloading fbevents.js. The library drains this queue. */
function ensureStub() {
  if (typeof window.fbq === "function") return;
  const fbq = function (this: unknown) {
    const queued = fbq as NonNullable<Window["fbq"]>;
    if (queued.callMethod) queued.callMethod.apply(queued, arguments as unknown as unknown[]);
    else queued.queue?.push(arguments);
  } as NonNullable<Window["fbq"]>;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.push = fbq;
  window.fbq = fbq;
  window._fbq = fbq;
}

function MetaPixelTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (lastPageViewPath === null) {
      lastPageViewPath = pathname;
    } else if (lastPageViewPath !== pathname) {
      lastPageViewPath = pathname;
      trackPageView();
    }

    if (lastPageEventPath !== pathname) {
      lastPageEventPath = pathname;
      trackPageEvents(pathname);
    }
  }, [pathname]);

  useEffect(() => {
    document.addEventListener("click", onDocumentClick, { capture: true });
    return () => document.removeEventListener("click", onDocumentClick, { capture: true });
  }, []);

  return null;
}

/** Loads fbevents.js on the first gesture, or after a long quiet period. */
function PixelLoader({ pixelId }: { pixelId: string }) {
  useEffect(() => {
    ensureStub();

    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      ensureStub();
      const script = document.createElement("script");
      script.async = true;
      script.src = PIXEL_SRC;
      document.body.appendChild(script);
      window.fbq?.("init", pixelId);
      window.fbq?.("track", "PageView");
    };

    const events = ["pointerdown", "keydown", "scroll"] as const;
    for (const event of events) {
      window.addEventListener(event, start, { once: true, passive: true });
    }
    const timer = window.setTimeout(start, PIXEL_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      for (const event of events) window.removeEventListener(event, start);
    };
  }, [pixelId]);

  return null;
}

/** Meta Pixel base code plus SPA tracking. Renders nothing without a pixel ID. */
export default function MetaPixel() {
  if (!isMetaPixelEnabled) return null;

  return (
    <>
      <PixelLoader pixelId={META_PIXEL_ID} />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          alt=""
          src={`https://www.facebook.com/tr?id=${encodeURIComponent(META_PIXEL_ID)}&ev=PageView&noscript=1`}
        />
      </noscript>
      <MetaPixelTracker />
    </>
  );
}
