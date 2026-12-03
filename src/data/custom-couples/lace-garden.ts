import type { CalendarEvent } from "@/lib/calendar";
import type { Lang } from "@/lib/i18n";

export type LaceArt =
  | "garden"
  | "gardenTall"
  | "gardenMist"
  | "envelope"
  | "heart"
  | "card"
  | "locationPin";

/** The design's pictures, in /public/custom-templates/lace-garden/. */
export const LACE_ART: Record<LaceArt, string> = {
  garden: "/custom-templates/lace-garden/garden.webp",
  /** Portrait garden (cream sky on top) behind the details card. */
  gardenTall: "/custom-templates/lace-garden/garden-tall.webp",
  /** Misty grey garden behind the lace heart. */
  gardenMist: "/custom-templates/lace-garden/garden-mist.webp",
  envelope: "/custom-templates/lace-garden/envelope.webp",
  heart: "/custom-templates/lace-garden/lace-heart.webp",
  card: "/custom-templates/lace-garden/card.webp",
  locationPin: "/custom-templates/lace-garden/location-pin.svg",
};

/**
 * Lace Garden: a watercolour garden with a lace envelope, a lace heart
 * "save the date", a countdown, a deckled paper card with the details and a
 * location badge, and an RSVP form that sends the answer on WhatsApp.
 *
 * Made for one honoree (bridal shower, birthday, graduation...), but any
 * occasion works: every line of text comes from here.
 */
export type LaceGardenInvitation = {
  lang: Lang;
  /** Id used in /calendar/<id>. */
  calendarId: string;
  /** Card title: a script line above big caps, e.g. "Rema's" + "Bridal Shower". */
  title: { script: string; main: string };
  /** Script title over the envelope. Defaults to `${script} ${main}`. */
  coverTitle?: string;
  /** Hint under the envelope. Defaults to "Tap the envelope to open". */
  coverHint?: string;
  /** Script line inside the lace heart. Defaults to "Save the Date". */
  heartTitle?: string;
  /** Date inside the lace heart, e.g. "31.12.2026". */
  heartDate: string;
  /** Small caps line under the title, e.g. "A special gathering to celebrate…". */
  subtitle: string;
  /** The three columns at the bottom of the card. */
  details: {
    /** e.g. "Radisson Jeddah" (wraps onto two lines by itself). */
    place: string;
    /** e.g. "6:00" */
    time: string;
    /** e.g. "Friday" */
    weekday: string;
    /** e.g. "13.11.2026" */
    date: string;
  };
  /** ISO date-time with the venue's offset, e.g. "2026-11-13T18:00:00+03:00". */
  start: string;
  end: string;
  venue: {
    name: string;
    address?: string;
    /** Opened by the round location badge on the card. */
    mapUrl?: string;
  };
  /** Language of the small countdown labels; defaults to `lang`. */
  countdownLang?: Lang;
  /** Background track; omit for no music button. */
  music?: string;
  /**
   * RSVP form (name, coming or not, a message) that opens WhatsApp with the
   * answer filled in. `whatsapp` is the number (international, digits only);
   * leave it empty to let the guest pick the chat. Omit to hide the form.
   */
  rsvp?: {
    whatsapp: string;
    /** Label above the message box. Defaults to "A message to the bride". */
    messageLabel?: string;
  };
  /** Swap any picture for another design's. */
  art?: Partial<Record<LaceArt, string>>;
  /** Background of the RSVP form, e.g. "#898a6a". */
  palette?: { rsvp?: string };
};

export function laceGardenEvent(data: LaceGardenInvitation): CalendarEvent {
  const { venue } = data;
  return {
    id: data.calendarId,
    title: `${data.title.script} ${data.title.main}`,
    start: data.start,
    end: data.end,
    location: venue.address ? `${venue.name}, ${venue.address}` : venue.name,
    details: data.subtitle,
  };
}
