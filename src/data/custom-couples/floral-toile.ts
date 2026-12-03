import type { GalleryPhoto } from "@/data/heritage-script";
import { eventFromInvite } from "@/lib/calendar";
import type { Lang } from "@/lib/i18n";

/**
 * Floral Toile: a red-on-cream engraved flowers invitation for custom
 * couples. Opener card, arch "save the date", ceremony card with the
 * parents' names, photo carousel, and reception card with a month calendar.
 */
export type FloralToileInvitation = {
  lang: Lang;
  /** Id used in /calendar/<id>. */
  calendarId: string;
  couple: { first: string; second: string };
  /**
   * Longer names for the ceremony card, e.g. first + father's name
   * ("Youssef Essam"). Falls back to `couple`.
   */
  fullNames?: { first: string; second: string };
  /** Fathers' (or families') names shown above the announcement. Optional. */
  parents?: {
    first: { title?: string; name: string };
    second: { title?: string; name: string };
  };
  /** Line above the names, e.g. "We joyfully announce the wedding of our children". */
  announce: string;
  dateLabel: { weekday: string; day: string; month: string; year: string };
  /** ISO date-time with the venue's offset, e.g. "2026-12-25T18:00:00+02:00". */
  start: string;
  end: string;
  /** Short time shown next to the weekday, e.g. "18:00" or "٦ مساءً". */
  timeLabel: string;
  venue: {
    name: string;
    address?: string;
    /** Link for "Open in Maps" (e.g. the couple's maps.app.goo.gl link). */
    mapUrl?: string;
    /**
     * Place searched for the embedded map and "Get directions", e.g.
     * "Pyramids Park Resort Hotel, Kerdasa, Giza". Omit to hide the map.
     */
    mapQuery?: string;
  };
  /** Background track; omit for no music button. */
  music?: string;
  /** WhatsApp number (international, digits only) for "Confirm attendance". */
  rsvp?: { whatsapp: string; message?: string };
  /**
   * Guestbook: guests write a wish that opens in WhatsApp, ready to send.
   * `whatsapp` is the number (international, digits only); leave it empty
   * to let the guest pick the chat in WhatsApp.
   */
  guestbook?: { whatsapp: string };
  gallery: readonly GalleryPhoto[];
};

export function floralToileEvent(data: FloralToileInvitation) {
  return eventFromInvite(data.calendarId, {
    lang: data.lang,
    couple: data.couple,
    intro: data.announce,
    tagline: data.timeLabel,
    start: data.start,
    end: data.end,
    venue: data.venue,
  });
}
