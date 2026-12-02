import {
  floralToileEvent,
  type FloralToileInvitation,
} from "@/data/custom-couples/floral-toile";
import { heritageEvent, type HeritageInvitation } from "@/data/heritage-script";
import { googleCalendarUrl } from "@/lib/calendar";

type CustomCoupleBase = {
  /** URL segment, e.g. "omar&salma". */
  slug: string;
  occasion: "wedding" | "engagement";
  /** Paid option: hide the "Made with ♡ by Invitation Studio" line. */
  hideBranding?: boolean;
  /** Names in Latin letters, for the browser tab and link previews. */
  latinNames: { first: string; second: string };
};

/**
 * One bespoke couple invitation, served at /custom-templates/<slug>.
 * `template` picks the design; `invitation` holds what that design shows.
 */
export type CustomCouple = CustomCoupleBase &
  (
    | {
        /** Heritage Script, in Arabic. Empty `attire` or `venue.city` is hidden. */
        template: "heritage-script";
        invitation: HeritageInvitation;
      }
    | {
        /** Red engraved flowers on cream, Arabic or English. */
        template: "floral-toile";
        invitation: FloralToileInvitation;
      }
  );

/** Add a couple here to publish their invitation page. */
export const customCouples: readonly CustomCouple[] = [
  {
    slug: "abdelrahman&sogoud",
    template: "heritage-script",
    occasion: "engagement",
    latinNames: { first: "Abdelrahman", second: "Sogoud" },
    invitation: {
      lang: "ar",
      calendarId: "abdelrahman-sogoud",
      couple: { first: "عبدالرحمن", second: "سجود" },
      kicker: "بمباركة عائلتيهما",
      honour: "يتشرفان بدعوتكم لحضور حفل الخطوبة",
      closing: "حفل خطوبتهما",
      dateLabel: {
        weekday: "الجمعة",
        day: "11",
        month: "ديسمبر",
        year: "2026",
      },
      // TODO: confirm the time with the couple (7 PM assumed).
      start: "2026-12-11T19:00:00+02:00",
      end: "2026-12-11T23:00:00+02:00",
      timeLabel: "الساعة السابعة مساءً",
      venue: {
        name: "بانوراما سيتي",
        city: "",
        address: "",
        mapUrl: "https://maps.app.goo.gl/ZfMJu4GAXacGHtKY6",
      },
      attire: "",
      music: "/voices/abdelrahman-sogoud-voice.mp3",
      gallery: [
        {
          src: "/couples/abdelrahman&sogoud/1.webp",
          alt: "عبدالرحمن وسجود مع بوكيه الورد الأحمر",
          // Portrait photo, in its own shape.
          ratio: 3 / 4,
        },
        {
          src: "/couples/abdelrahman&sogoud/2.webp",
          alt: "سيلفي لعبدالرحمن وسجود جنب الورد",
          // Selfie: trimmed on the roses' side so both faces stay in.
          ratio: 4 / 3,
          focus: "25% 50%",
        },
      ],
    },
  },
  {
    slug: "youssef&aliaa",
    template: "floral-toile",
    occasion: "wedding",
    latinNames: { first: "Youssef", second: "Aliaa" },
    invitation: {
      lang: "en",
      calendarId: "youssef-aliaa",
      couple: { first: "Youssef", second: "Aliaa" },
      // Groom's father, then the bride's (as in the couple's reference video).
      parents: {
        first: { title: "Dr.", name: "Essam Abdelaziz" },
        second: { title: "Dr.", name: "Yasser Sallam" },
      },
      announce: "We joyfully announce the wedding of our children",
      dateLabel: {
        weekday: "Friday",
        day: "25",
        month: "December",
        year: "2026",
      },
      // Starts around 6 PM; end time assumed.
      start: "2026-12-25T18:00:00+02:00",
      end: "2026-12-25T23:00:00+02:00",
      timeLabel: "18:00",
      venue: {
        name: "Pyramids Park Resort",
        address: "Cairo–Alexandria Desert Road, Giza",
        mapUrl: "https://maps.app.goo.gl/LTqcm59aaixZuo7v8",
        mapQuery:
          "Pyramids Park Resort Hotel, Cairo - Alexandria Desert Rd, Kerdasa, Giza",
      },
      music: "/voices/youssef-aliaa-voice.mp3",
      // Wishes go to this WhatsApp (010 9447 5448, Egypt).
      guestbook: { whatsapp: "201094475448" },
      gallery: [
        {
          src: "/couples/youssef&aliaa/5.webp",
          alt: "Youssef and Aliaa outside, smiling together",
          ratio: 739 / 986,
        },
        {
          src: "/couples/youssef&aliaa/4.webp",
          alt: "Youssef and Aliaa at an evening venue",
          ratio: 739 / 987,
        },
        {
          src: "/couples/youssef&aliaa/2.webp",
          alt: "Youssef and Aliaa as little children, dressed as bride and groom",
          ratio: 1080 / 806,
        },
        {
          src: "/couples/youssef&aliaa/3.webp",
          alt: "Youssef and Aliaa under a neon sign",
          ratio: 899 / 1175,
        },
        {
          src: "/couples/youssef&aliaa/1.webp",
          alt: "Youssef and Aliaa holding hands in a garden",
          ratio: 899 / 1228,
        },
      ],
    },
  },
];

export function customCoupleEvent(couple: CustomCouple) {
  const event =
    couple.template === "floral-toile"
      ? floralToileEvent(couple.invitation)
      : heritageEvent(couple.invitation);
  if (couple.occasion !== "engagement") return event;
  const { lang, couple: names } = couple.invitation;
  return {
    ...event,
    title:
      lang === "ar"
        ? `خطوبة ${names.first} و${names.second}`
        : `${names.first} & ${names.second} Engagement`,
  };
}

export function getCalendarUrl(couple: CustomCouple) {
  return googleCalendarUrl(customCoupleEvent(couple));
}

export function getCouple(slug: string) {
  const decoded = decodeURIComponent(slug);
  return customCouples.find(
    (customCouple) =>
      customCouple.slug === slug || customCouple.slug === decoded,
  );
}
