import { botanicalInvitations, type BotanicalContent } from "@/data/botanical";
import {
  coastalLightInvitations,
  type CoastalLightInvitation,
} from "@/data/coastal-light";
import {
  desertBloomInvitations,
  type DesertBloomInvitation,
} from "@/data/desert-bloom";
import { elegantInvitations, type ElegantInvitation } from "@/data/elegant";
import {
  heritageInvitations,
  type HeritageInvitation,
} from "@/data/heritage-script";
import { eventFromInvite, type CalendarEvent } from "@/lib/calendar";
import type { Lang } from "@/lib/i18n";
import type { InviteForm } from "./schema";

/** Every invitation is in Egypt's time zone. */
export const INVITE_TIMEZONE = "Africa/Cairo";

/** The data each template's <Invitation> renders, tagged by template. */
export type BuiltInvitation =
  | { template: "botanical"; data: BotanicalContent }
  | { template: "elegant"; data: ElegantInvitation }
  | { template: "coastal-light"; data: CoastalLightInvitation }
  | { template: "desert-bloom"; data: DesertBloomInvitation }
  | {
      template: "heritage-script";
      data: HeritageInvitation;
      copy: { section: string; heading: string };
    };

/* ------------------------------------------------------------------ dates */

/** "+02:00" or "+03:00": Cairo's UTC offset on that day (summer time). */
function cairoOffset(date: string, time: string) {
  const guess = new Date(`${date}T${time}:00Z`);
  const name = new Intl.DateTimeFormat("en-US", {
    timeZone: INVITE_TIMEZONE,
    timeZoneName: "longOffset",
  })
    .formatToParts(guess)
    .find((part) => part.type === "timeZoneName")?.value;
  const match = name?.match(/GMT([+-]\d{2}):?(\d{2})?/);
  return match ? `${match[1]}:${match[2] ?? "00"}` : "+02:00";
}

function addDays(date: string, days: number) {
  const at = new Date(`${date}T00:00:00Z`);
  at.setUTCDate(at.getUTCDate() + days);
  return at.toISOString().slice(0, 10);
}

function isoTimes(form: InviteForm) {
  const start = `${form.date}T${form.startTime}:00${cairoOffset(form.date, form.startTime)}`;
  // A party that ends "at 1:00" ends the next day.
  const endDate = form.endTime <= form.startTime ? addDays(form.date, 1) : form.date;
  const end = `${endDate}T${form.endTime}:00${cairoOffset(endDate, form.endTime)}`;
  return { start, end };
}

function dateLabel(date: string, lang: Lang) {
  const at = new Date(`${date}T12:00:00Z`);
  const locale = lang === "ar" ? "ar-EG" : "en-GB";
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(at);
  return {
    weekday: part({ weekday: "long" }),
    day: String(at.getUTCDate()),
    month: part({ month: "long" }),
    year: String(at.getUTCFullYear()),
  };
}

/** "7:00 PM" / "7:00 مساءً". */
function shortTime(time: string, lang: Lang) {
  const [h, m] = time.split(":").map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  const clock = `${hour}:${String(m).padStart(2, "0")}`;
  if (lang === "ar") return `${clock} ${h < 12 ? "صباحًا" : "مساءً"}`;
  return `${clock} ${h < 12 ? "AM" : "PM"}`;
}

function longTime(form: InviteForm) {
  if (form.timeLabel) return form.timeLabel;
  const short = shortTime(form.startTime, form.lang);
  return form.lang === "ar" ? `الساعة ${short}` : `At ${short}`;
}

/* ------------------------------------------------------------------- copy */

const OCCASION = {
  wedding: {
    en: {
      tagline: "invite you to celebrate their wedding",
      closing: "at the celebration of their marriage",
      section: "Celebration details",
      heading: "The evening",
      event: "Wedding",
    },
    ar: {
      tagline: "يتشرفان بدعوتكم لحضور حفل زفافهما",
      closing: "حفل زفافهما",
      section: "تفاصيل الفرح",
      heading: "السهرة",
      event: "فرح",
    },
  },
  engagement: {
    en: {
      tagline: "invite you to celebrate their engagement",
      closing: "at the celebration of their engagement",
      section: "Engagement details",
      heading: "The engagement",
      event: "Engagement",
    },
    ar: {
      tagline: "يتشرفان بدعوتكم لحضور حفل خطوبتهما",
      closing: "حفل خطوبتهما",
      section: "تفاصيل الخطوبة",
      heading: "الخطوبة",
      event: "خطوبة",
    },
  },
} as const;

function occasionCopy(form: InviteForm) {
  return OCCASION[form.occasion][form.lang];
}

function rsvpMessage(form: InviteForm) {
  const { first, second } = form.couple;
  const copy = occasionCopy(form);
  return form.lang === "ar"
    ? `أهلًا!\nأكيد هحضر ${copy.event} ${first} و${second}\nألف مبروك!`
    : `Hello! I would love to confirm my attendance to ${first} & ${second}'s ${copy.event.toLowerCase()}.`;
}

function photos(form: InviteForm, fallback: readonly { src: string; alt: string }[]) {
  if (form.gallery.length === 0) return fallback;
  const { first, second } = form.couple;
  return form.gallery.map((src, index) => ({
    src,
    alt:
      form.lang === "ar"
        ? `${first} و${second}، صورة ${index + 1}`
        : `${first} & ${second}, photo ${index + 1}`,
  }));
}

/** Fields every template shares. */
function common(form: InviteForm, calendarId: string) {
  const copy = occasionCopy(form);
  return {
    lang: form.lang,
    calendarId,
    couple: { first: form.couple.first, second: form.couple.second },
    ...isoTimes(form),
    dateLabel: dateLabel(form.date, form.lang),
    timeLabel: longTime(form),
    tagline: form.tagline || copy.tagline,
  };
}

/** The customer's program, or one line with the start time and venue. */
function program(form: InviteForm, fallbackTitle: string) {
  if (form.program.length > 0) return form.program;
  return [{ time: longTime(form), title: fallbackTitle, detail: form.venue.name }];
}

/* --------------------------------------------------------------- builders */

/**
 * Turns the customer's form into the data a template renders. Wording the
 * customer left empty keeps the template's own sample copy.
 */
export function buildInvitation(form: InviteForm, calendarId: string): BuiltInvitation {
  const lang = form.lang;
  const base = common(form, calendarId);
  const music = form.music || undefined;
  const rsvp = {
    whatsapp: form.rsvp.whatsapp,
    message: rsvpMessage(form),
    deadline: form.rsvp.deadline,
  };

  switch (form.template) {
    case "botanical": {
      const sample = botanicalInvitations[lang];
      return {
        template: "botanical",
        data: {
          ...base,
          intro: form.intro || sample.intro,
          venue: {
            name: form.venue.name,
            address: form.venue.address || form.venue.city || undefined,
            mapUrl: form.venue.mapUrl,
          },
          dressCode: form.dressCode || undefined,
          music: music ?? sample.music,
          rsvp,
          gallery: photos(form, sample.gallery),
        },
      };
    }

    case "elegant": {
      const sample = elegantInvitations[lang];
      const [ceremony, celebration] = program(form, sample.moments[0].label);
      const moments: ElegantInvitation["moments"][number][] = [
        { kind: "ceremony", label: ceremony.title, time: ceremony.time, detail: ceremony.detail },
      ];
      if (celebration) {
        moments.push({
          kind: "celebration",
          label: celebration.title,
          time: celebration.time,
          detail: celebration.detail,
        });
      }
      if (form.dressCode) {
        const attire = sample.moments.find((moment) => moment.kind === "attire");
        moments.push({
          kind: "attire",
          label: attire?.label ?? (lang === "ar" ? "اللبس" : "Attire"),
          time: form.dressCode,
          detail: "",
        });
      }
      return {
        template: "elegant",
        data: {
          ...sample,
          ...base,
          initials: `${[...form.couple.first][0]}&${[...form.couple.second][0]}`,
          intro: form.intro || sample.intro,
          verse: form.message || sample.verse,
          music: music ?? sample.music,
          venue: {
            name: form.venue.name,
            address: form.venue.address || form.venue.city,
            mapUrl: form.venue.mapUrl,
          },
          moments,
          gallery: photos(form, sample.gallery),
          rsvp,
        },
      };
    }

    case "coastal-light": {
      const sample = coastalLightInvitations[lang];
      return {
        template: "coastal-light",
        data: {
          ...sample,
          ...base,
          intro: form.intro || sample.intro,
          note: form.message || sample.note,
          music: music ?? sample.music,
          venue: {
            name: form.venue.name,
            address: form.venue.address || form.venue.city,
            mapUrl: form.venue.mapUrl,
          },
          dressCode: form.dressCode,
          gallery: photos(form, sample.gallery),
          moments: program(form, sample.moments[0].label).map((item) => ({
            label: item.title,
            time: item.time,
            detail: item.detail,
          })),
          rsvp,
        },
      };
    }

    case "desert-bloom": {
      const sample = desertBloomInvitations[lang];
      const { first, second } = form.couple;
      return {
        template: "desert-bloom",
        data: {
          ...sample,
          ...base,
          intro: form.intro || sample.intro,
          welcome: form.message || sample.welcome,
          timeShort: shortTime(form.startTime, lang),
          music: music ?? sample.music,
          venue: {
            name: form.venue.name,
            city: form.venue.city,
            address: form.venue.address || form.venue.city,
            mapUrl: form.venue.mapUrl,
          },
          moments: program(form, sample.moments[0].title),
          gallery: photos(form, sample.gallery),
          rsvp: {
            ...rsvp,
            wish:
              lang === "ar"
                ? `${first} و${second}، ألف مبروك! ربنا يتمملكم على خير ويسعدكم دايمًا.`
                : `${first} & ${second}, wishing you a lifetime of love and blooming days!`,
          },
        },
      };
    }

    case "heritage-script": {
      const sample = heritageInvitations[lang];
      const copy = occasionCopy(form);
      return {
        template: "heritage-script",
        copy: { section: copy.section, heading: copy.heading },
        data: {
          ...sample,
          ...base,
          kicker: form.intro || sample.kicker,
          honour:
            form.tagline ||
            (lang === "ar"
              ? `يتشرفان بدعوتكم لحضور حفل ${form.occasion === "engagement" ? "الخطوبة" : "الزفاف"}`
              : sample.honour),
          closing: copy.closing,
          venue: {
            name: form.venue.name,
            city: form.venue.city,
            address: form.venue.address,
            mapUrl: form.venue.mapUrl,
          },
          attire: form.dressCode,
          music: music ?? sample.music,
          gallery: photos(form, sample.gallery),
        },
      };
    }
  }
}

/** Calendar event for a built invitation, titled for its occasion. */
export function invitationEvent(
  built: BuiltInvitation,
  occasion: InviteForm["occasion"],
): CalendarEvent {
  const data = built.data;
  const lang = data.lang ?? "en";
  const event = eventFromInvite(data.calendarId ?? "invite", {
    lang,
    couple: data.couple,
    intro: "intro" in data ? data.intro : data.kicker,
    tagline: "tagline" in data ? data.tagline : data.honour,
    start: data.start,
    end: data.end,
    venue: data.venue,
  });
  const { first, second } = data.couple;
  const word = OCCASION[occasion][lang].event;
  return {
    ...event,
    title: lang === "ar" ? `${word} ${first} و${second}` : `${first} & ${second} ${word}`,
  };
}
