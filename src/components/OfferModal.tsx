"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";
import { useLang } from "@/components/i18n/LangProvider";
import { useDialog } from "@/hooks/useDialog";
import { pad, useRemainingTime } from "@/hooks/useRemainingTime";
import { offer } from "@/lib/contact";

/** When this visitor's countdown ends (ms since epoch), kept across visits. */
const ENDS_AT_KEY = "offer-ends-at-v2";
/**
 * Set once the modal has shown in this browser session (the tab). Kept in
 * sessionStorage, so full page loads, reloads and back/forward all skip it.
 */
const SEEN_KEY = "offer-modal-seen";

const COPY = {
  en: {
    kicker: "Limited offer",
    title: `${offer.percent}% off everything`,
    lead: "Every invitation website, video and photo is half price. The offer ends in:",
    units: ["Days", "Hours", "Minutes", "Seconds"],
    cta: "See the offers",
    close: "Close",
  },
  ar: {
    kicker: "عرض لفترة محدودة",
    title: `خصم ${offer.percent}% على كل حاجة`,
    lead: "كل مواقع الدعوات والفيديوهات والصور بنص السعر. العرض هيخلص بعد:",
    units: ["يوم", "ساعة", "دقيقة", "ثانية"],
    cta: "شوف العروض",
    close: "إغلاق",
  },
} as const;

function readStorage(storage: Storage, key: string) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(storage: Storage, key: string, value: string) {
  try {
    storage.setItem(key, value);
  } catch {
    // Private mode or blocked storage: the modal still works for this page.
  }
}

/**
 * Sale announcement shown when a visitor opens the site, with a 3-day 12-hour
 * countdown. The countdown starts on the visitor's first visit and restarts
 * once it runs out. It shows only the first time the visitor opens the site in
 * a session, never again on navigation or reload in that tab.
 */
export default function OfferModal() {
  const [endsAt, setEndsAt] = useState<number | null>(null);

  useEffect(() => {
    if (readStorage(sessionStorage, SEEN_KEY)) return;
    writeStorage(sessionStorage, SEEN_KEY, "1");
    let end = Number(readStorage(localStorage, ENDS_AT_KEY));
    if (!end || end <= Date.now()) {
      end = Date.now() + offer.durationMs;
      writeStorage(localStorage, ENDS_AT_KEY, String(end));
    }
    // Opens after hydration, from browser-only storage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEndsAt(end);
  }, []);

  if (endsAt === null) return null;

  const close = () => setEndsAt(null);

  return createPortal(<OfferDialog endsAt={endsAt} onClose={close} />, document.body);
}

function OfferDialog({ endsAt, onClose }: { endsAt: number; onClose: () => void }) {
  const lang = useLang();
  const t = COPY[lang];
  const remaining = useRemainingTime(endsAt);
  useDialog({ Escape: onClose });

  const values = remaining
    ? [remaining.days, remaining.hours, remaining.minutes, remaining.seconds]
    : [3, 12, 0, 0];

  return (
    <div
      className="fixed inset-0 z-[140] flex animate-fade-in items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offer-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md animate-fade-up overflow-hidden bg-ivory px-6 pt-8 pb-6 text-center shadow-[0_30px_70px_-30px_rgba(0,0,0,0.6)] sm:px-8"
        onClick={(event) => event.stopPropagation()}
      >
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose/60 via-gold to-sage/70"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-2.5 border border-gold/25"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gold/20 blur-3xl"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute top-3 end-3 z-10 grid h-9 w-9 place-items-center rounded-full text-ink-muted transition hover:bg-ivory-deep hover:text-ink"
        >
          <LuX className="h-5 w-5" />
        </button>

        <p className="relative text-xs tracking-[0.2em] text-rose uppercase">{t.kicker}</p>
        <h2
          id="offer-modal-title"
          className="relative mt-2 font-display text-4xl leading-tight text-ink"
        >
          {t.title}
        </h2>
        <p className="relative mt-3 text-sm leading-relaxed text-ink-muted">{t.lead}</p>

        <div
          dir="ltr"
          role="timer"
          aria-live="off"
          className="relative mt-5 grid grid-cols-4 gap-2"
        >
          {/* Days first, read left to right in both languages. */}
          {values.map((value, i) => (
            <div key={i} className="flex flex-col items-center border border-gold/40 bg-white py-3">
              <span className="font-display text-3xl leading-none text-ink [font-variant-numeric:lining-nums_tabular-nums]">
                {pad(value)}
              </span>
              <span className="mt-1.5 text-[10px] tracking-[0.14em] text-ink-muted uppercase">
                {t.units[i]}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="shine-sweep relative mt-6 flex h-12 w-full items-center justify-center rounded-full bg-sage-deep text-sm font-medium tracking-wide text-white transition hover:bg-sage"
        >
          {t.cta}
        </button>
      </div>
    </div>
  );
}
