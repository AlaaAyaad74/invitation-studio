import { eventFromInvite, googleCalendarUrl } from "@/lib/calendar";
import type { Lang } from "@/lib/i18n";

export type ProgrammeIcon = "ring" | "sparkle" | "dinner" | "dance";

export type MoonlitGateInvitation = {
  lang: Lang;
  calendarId: string;
  couple: { first: string; second: string };
  /** Script line above the portrait once the veil is lifted. */
  headline: string;
  dateLabel: { weekday: string; day: string; month: string; year: string };
  /** Short numeric date line under the names: "18 · 09 · 2027". */
  shortDate: string;
  start: string;
  end: string;
  timeLabel: string;
  venue: {
    name: string;
    city: string;
    address: string;
    mapUrl: string;
  };
  /** Couple photo in the round moon frame; `focus` is its CSS object-position. */
  portrait: { src: string; alt: string; focus?: string };
  intro: {
    video: string;
    poster: string;
  };
  programme: { time: string; title: string; note?: string; icon: ProgrammeIcon }[];
  /** Couple photos for the gallery. */
  gallery: { src: string; alt: string }[];
  music: string;
};

const shared = {
  start: "2027-09-18T19:00:00+03:00",
  end: "2027-09-19T00:00:00+03:00",
  mapUrl: "https://maps.google.com/?q=Moonlight+Garden+Cairo",
  intro: {
    video: "/moonlit-gate/moonlit-gate-intro.mp4",
    poster: "/moonlit-gate/moonlit-gate-poster.webp",
  },
  portrait: "/heritage-script/couple/5.webp",
  music: "/voices/elegant-voice.mp3",
  gallery: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/heritage-script/couple/${n}.webp`),
};

export const moonlitGateInvitation: MoonlitGateInvitation = {
  lang: "en",
  calendarId: "moonlit-gate",
  couple: { first: "Youssef", second: "Laila" },
  headline: "We are getting married",
  dateLabel: { weekday: "Saturday", day: "18", month: "September", year: "2027" },
  shortDate: "18 · 09 · 2027",
  start: shared.start,
  end: shared.end,
  timeLabel: "at 7:00 PM",
  venue: {
    name: "The Moonlight Garden",
    city: "Cairo, Egypt",
    address: "Cairo, Egypt",
    mapUrl: shared.mapUrl,
  },
  portrait: {
    src: shared.portrait,
    alt: "Laila rests against Youssef in a close portrait",
    focus: "45% 35%",
  },
  intro: shared.intro,
  programme: [
    { time: "7:00 PM", title: "Ceremony under the moon", note: "The rose garden", icon: "ring" },
    { time: "8:00 PM", title: "Cocktails by the fountain", icon: "sparkle" },
    { time: "9:00 PM", title: "Dinner by candlelight", note: "The lantern terrace", icon: "dinner" },
    { time: "10:30 PM", title: "First dance & celebration", icon: "dance" },
  ],
  gallery: shared.gallery.map((src, i) => ({ src, alt: `Youssef and Laila, photo ${i + 1}` })),
  music: shared.music,
};

export const moonlitGateInvitationAr: MoonlitGateInvitation = {
  lang: "ar",
  calendarId: "moonlit-gate-ar",
  couple: { first: "يوسف", second: "ليلى" },
  headline: "قررنا نكمل الحكاية سوا",
  dateLabel: { weekday: "السبت", day: "18", month: "سبتمبر", year: "2027" },
  shortDate: "18 · 09 · 2027",
  start: shared.start,
  end: shared.end,
  timeLabel: "الساعة 7 مساءً",
  venue: {
    name: "حديقة ضوء القمر",
    city: "القاهرة، مصر",
    address: "القاهرة، مصر",
    mapUrl: shared.mapUrl,
  },
  portrait: {
    src: shared.portrait,
    alt: "ليلى مستندة على يوسف في صورة قريبة",
    focus: "45% 35%",
  },
  intro: shared.intro,
  programme: [
    { time: "7:00", title: "كتب الكتاب تحت القمر", note: "جنينة الورد", icon: "ring" },
    { time: "8:00", title: "استقبال جنب النافورة", icon: "sparkle" },
    { time: "9:00", title: "العشا على ضوء الشموع", note: "تراس الفوانيس", icon: "dinner" },
    { time: "10:30", title: "أول رقصة والاحتفال", icon: "dance" },
  ],
  gallery: shared.gallery.map((src, i) => ({ src, alt: `يوسف وليلى، صورة ${i + 1}` })),
  music: shared.music,
};

export const moonlitGateInvitations: Record<Lang, MoonlitGateInvitation> = {
  en: moonlitGateInvitation,
  ar: moonlitGateInvitationAr,
};

export function moonlitGateEvent(data: MoonlitGateInvitation) {
  return eventFromInvite(data.calendarId, {
    lang: data.lang,
    couple: data.couple,
    intro: data.lang === "ar" ? `${data.headline}،` : `${data.headline}:`,
    tagline:
      data.lang === "ar"
        ? "ويسعدنا تكونوا معانا تحت ضوء القمر"
        : "join us for an evening under the moon",
    start: data.start,
    end: data.end,
    venue: data.venue,
  });
}

export function getCalendarUrl(data: MoonlitGateInvitation) {
  return googleCalendarUrl(moonlitGateEvent(data));
}
