import { z } from "zod";

/** Templates a customer can fill in themselves. */
export const INVITE_TEMPLATES = [
  "elegant",
  "botanical",
  "coastal-light",
  "desert-bloom",
  "heritage-script",
] as const;

export type InviteTemplate = (typeof INVITE_TEMPLATES)[number];

export function isInviteTemplate(value: unknown): value is InviteTemplate {
  return (
    typeof value === "string" &&
    (INVITE_TEMPLATES as readonly string[]).includes(value)
  );
}

/**
 * Templates whose hero video has the couple's names baked in, so each couple
 * needs a new video. They stay in INVITE_TEMPLATES so existing requests and
 * admin edits keep working, but customers are not offered self-service.
 */
const NAMED_VIDEO_TEMPLATES: readonly InviteTemplate[] = [
  "coastal-light",
  "desert-bloom",
];

/** True when visitors should see a button to create this template themselves. */
export function canCreateInvite(value: unknown): value is InviteTemplate {
  return isInviteTemplate(value) && !NAMED_VIDEO_TEMPLATES.includes(value);
}

export const MAX_PHOTOS = 10;
export const MAX_YEARS_AHEAD = 3;

/** "YYYY-MM-DD" for today in Egypt, optionally some years ahead. */
export function todayInCairo(yearsAhead = 0) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  if (!yearsAhead) return today;
  return `${Number(today.slice(0, 4)) + yearsAhead}${today.slice(4)}`;
}
export const MAX_PROGRAM = 4;

const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => text(max).min(1);
const optional = (max: number) => text(max).optional().default("");

const httpsUrl = z
  .string()
  .trim()
  .max(2000)
  .url()
  .refine((value) => value.startsWith("https://"), "Must be an https link");

/** Digits only, with country code, e.g. 201001234567. */
const phone = z
  .string()
  .trim()
  .transform((value) => value.replace(/[^\d]/g, ""))
  .pipe(z.string().min(8).max(15));

/** Everything the customer types into /create/<template>. */
export const inviteFormSchema = z.object({
  template: z.enum(INVITE_TEMPLATES),
  lang: z.enum(["ar", "en"]),
  occasion: z.enum(["wedding", "engagement"]),
  couple: z.object({
    /** Groom's first name, as shown on the invitation. */
    first: required(40),
    /** Bride's first name, as shown on the invitation. */
    second: required(40),
    /** Optional Latin spelling (older requests); see coupleTitle / suggestSlug. */
    firstLatin: optional(40),
    secondLatin: optional(40),
  }),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date")
    .refine((date) => date >= todayInCairo(), "datePast")
    .refine((date) => date <= todayInCairo(MAX_YEARS_AHEAD), "dateFar"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Pick a time"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Pick a time"),
  /** Optional wording for the time, e.g. "Seven o'clock in the evening". */
  timeLabel: optional(80),
  venue: z.object({
    name: required(80),
    city: optional(80),
    address: optional(160),
    mapUrl: httpsUrl,
  }),
  dressCode: optional(80),
  /** Short lines that replace the template's sample wording. */
  intro: optional(80),
  tagline: optional(120),
  message: optional(300),
  program: z
    .array(
      z.object({
        time: required(30),
        title: required(50),
        detail: optional(80),
      }),
    )
    .max(MAX_PROGRAM)
    .default([]),
  rsvp: z.object({
    whatsapp: phone,
    deadline: optional(80),
  }),
  gallery: z.array(httpsUrl).max(MAX_PHOTOS).default([]),
  music: httpsUrl.optional().or(z.literal("")).default(""),
  contact: z.object({
    name: required(80),
    email: z.string().trim().max(200).email(),
    phone,
  }),
  notes: optional(1000),
});

export type InviteForm = z.infer<typeof inviteFormSchema>;
export type InviteFormInput = z.input<typeof inviteFormSchema>;

/** True when the text has letters outside the invitation's language. */
function hasForeignLetters(value: string, lang: InviteForm["lang"]) {
  const allowed = lang === "ar" ? /\p{Script=Arabic}/u : /\p{Script=Latin}/u;
  // "ـ" and similar shared marks belong to no single script.
  const shared = /[\p{Script=Common}\p{Script=Inherited}]/u;
  return [...value].some((char) => /\p{L}/u.test(char) && !allowed.test(char) && !shared.test(char));
}

/** Text the customer writes that guests read on the invitation. */
const INVITATION_TEXTS = [
  "couple.first", "couple.second", "timeLabel",
  "venue.name", "venue.city", "venue.address", "dressCode",
  "intro", "tagline", "message", "rsvp.deadline",
];

/**
 * Dotted paths of invitation text written in another language. Reads the raw
 * input so these errors show alongside the schema's. Kept out of
 * inviteFormSchema so older requests stay editable in admin.
 */
export function wrongLangPaths(input: unknown): string[] {
  const at = (path: string) =>
    path.split(".").reduce<unknown>((node, key) => (node as Record<string, unknown> | null | undefined)?.[key], input);
  const lang = at("lang");
  if (lang !== "ar" && lang !== "en") return [];
  const program = at("program");
  const rows = Array.isArray(program) ? program.slice(0, MAX_PROGRAM) : [];
  const paths = [
    ...INVITATION_TEXTS,
    ...rows.flatMap((_, index) => ["time", "title", "detail"].map((key) => `program.${index}.${key}`)),
  ];
  return paths.filter((path) => {
    const value = at(path);
    return typeof value === "string" && hasForeignLetters(value, lang);
  });
}

/** Page slug: lowercase Latin letters, digits, "-" and one "&". */
export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]+(&[a-z0-9-]+)?$/, "Use a-z, 0-9, - and one &")
  .min(3)
  .max(60);

/** Egyptian-style Arabic to Latin letters, good enough for a link. */
const ARABIC_TO_LATIN: Record<string, string> = {
  ا: "a", أ: "a", إ: "e", آ: "a", ء: "", ئ: "e", ؤ: "o",
  ب: "b", ت: "t", ث: "th", ج: "g", ح: "h", خ: "kh", د: "d", ذ: "z",
  ر: "r", ز: "z", س: "s", ش: "sh", ص: "s", ض: "d", ط: "t", ظ: "z",
  ع: "a", غ: "gh", ف: "f", ق: "k", ك: "k", ل: "l", م: "m", ن: "n",
  ه: "h", ة: "a", و: "o", ي: "y", ى: "a",
};

function toLatin(name: string) {
  return [...name.normalize("NFKD").replace(/[ً-ٰٟ]/g, "")]
    .map((char) => ARABIC_TO_LATIN[char] ?? char)
    .join("");
}

/** "Omar & Salma" / "عمر و سلمى": names for titles, emails and the dashboard. */
export function coupleTitle(couple: InviteForm["couple"]) {
  const first = couple.firstLatin || couple.first;
  const second = couple.secondLatin || couple.second;
  return /^[\x20-\x7E]*$/.test(first + second) ? `${first} & ${second}` : `${first} و${second}`;
}

/** Link suggestion from the names, e.g. "omar&salma"; the admin can edit it. */
export function suggestSlug(form: Pick<InviteForm, "couple">) {
  const part = (name: string) =>
    toLatin(name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 28);
  const first = part(form.couple.firstLatin || form.couple.first) || "invite";
  const second = part(form.couple.secondLatin || form.couple.second) || "love";
  return `${first}&${second}`;
}
