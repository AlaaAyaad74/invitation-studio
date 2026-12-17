import { laceGardenEvent, type LaceGardenInvitation } from "@/data/custom-couples/lace-garden";
import type { Lang } from "@/lib/i18n";

const shared = {
  start: "2027-09-18T18:00:00+03:00",
  end: "2027-09-18T23:00:00+03:00",
  mapUrl: "https://maps.google.com/?q=The+Garden+House+Cairo",
  music: "/voices/botanical-voice.mp3",
  whatsapp: "201000000000",
};

/** Demo couple for the public Lace Garden template. */
export const laceGardenInvitation: LaceGardenInvitation = {
  lang: "en",
  calendarId: "lace-garden",
  title: { script: "Laila", main: "Youssef" },
  heartDate: "18.09.2027",
  subtitle: "Join us in the garden as we begin our life together.",
  details: {
    place: "The Garden House",
    time: "6:00",
    weekday: "Saturday",
    date: "18.09.2027",
  },
  start: shared.start,
  end: shared.end,
  venue: {
    name: "The Garden House",
    address: "Cairo, Egypt",
    mapUrl: shared.mapUrl,
  },
  music: shared.music,
  rsvp: { whatsapp: shared.whatsapp, messageLabel: "A message to the couple" },
};

export const laceGardenInvitationAr: LaceGardenInvitation = {
  lang: "ar",
  calendarId: "lace-garden-ar",
  title: { script: "ليلى", main: "ويوسف" },
  heartDate: "18.09.2027",
  subtitle: "تعالوا الجنينة نحتفل ببداية حياتنا سوا.",
  details: {
    place: "بيت الجنينة",
    time: "6:00",
    weekday: "السبت",
    date: "18.09.2027",
  },
  start: shared.start,
  end: shared.end,
  venue: {
    name: "بيت الجنينة",
    address: "القاهرة، مصر",
    mapUrl: shared.mapUrl,
  },
  music: shared.music,
  rsvp: { whatsapp: shared.whatsapp, messageLabel: "رسالة للعروسين" },
};

export const laceGardenInvitations: Record<Lang, LaceGardenInvitation> = {
  en: laceGardenInvitation,
  ar: laceGardenInvitationAr,
};

export { laceGardenEvent };
