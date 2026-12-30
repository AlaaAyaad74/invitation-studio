"use client";

import { useRouter } from "next/navigation";
import { LuTrash2 } from "react-icons/lu";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import PhoneInput from "@/components/PhoneInput";
import { uploadFile } from "@/lib/upload-client";
import type { Lang } from "@/lib/i18n";
import {
  MAX_PHOTOS,
  MAX_PROGRAM,
  MAX_YEARS_AHEAD,
  todayInCairo,
  type InviteFormInput,
  type InviteTemplate,
} from "@/lib/invites/schema";
import { previewInvite } from "../actions";

const COPY = {
  en: {
    invitation: "Invitation",
    inviteLang: "Invitation language",
    inviteLangHint: "Write the names and all invitation details in this language.",
    occasion: "Occasion",
    wedding: "Wedding",
    engagement: "Engagement",
    couple: "The couple",
    first: "Groom's first name",
    second: "Bride's first name",
    namesHint: "Write them exactly as they should appear on the invitation.",
    when: "Date & time",
    date: "Date",
    start: "Starts at",
    end: "Ends at",
    timeLabel: "Time wording (optional)",
    timeLabelHint: "e.g. Seven o'clock in the evening. Empty: 7:00 PM",
    where: "Venue",
    venue: "Venue name",
    city: "City (optional)",
    address: "Address (optional)",
    map: "Google Maps link",
    mapHint: "Open the place in Google Maps, tap Share, paste the link",
    dress: "Dress code (optional)",
    wording: "Wording (optional)",
    wordingHint: "Leave empty to keep the template's own lines.",
    intro: "Opening line, e.g. Together with their families",
    tagline: "Invitation line, e.g. invite you to celebrate their wedding",
    message: "A short message or verse",
    program: "Program (optional)",
    programHint: "e.g. 7:00 PM · Welcome · Drinks in the garden",
    addItem: "Add item",
    remove: "Remove",
    time: "Time",
    title: "Title",
    detail: "Detail (optional)",
    rsvp: "RSVP",
    deadline: "Reply-by line (optional), e.g. Kindly reply before 1 May",
    media: "Photos & music",
    photos: `Photos (up to ${MAX_PHOTOS}, JPG / PNG / WebP, 8 MB each)`,
    music: "Music or voice note (optional, MP3 / M4A, 10 MB)",
    uploading: "Uploading…",
    uploadFailed: "Upload failed. Tap Retry, or × to remove it.",
    retry: "Retry",
    contact: "Your contact details",
    contactHint: "We send the invitation link to this email.",
    name: "Your name",
    email: "Email",
    phone: "Phone / WhatsApp",
    phoneHint: "Guests' RSVPs will reach you on WhatsApp at this number.",
    notes: "Anything else we should know? (optional)",
    submit: "Go to payment",
    sending: "Opening…",
    preview: "Preview my invitation",
    previewing: "Building preview…",
    previewTitle: "Your invitation preview",
    previewHint: "This is how your guests will see it. Scroll inside to check every section.",
    edit: "Back to edit",
    review: "We review every invitation before it goes live, usually within a day.",
  },
  ar: {
    invitation: "الدعوة",
    inviteLang: "لغة الدعوة",
    inviteLangHint: "اكتب الأسماء وكل تفاصيل الدعوة بنفس اللغة دي.",
    occasion: "المناسبة",
    wedding: "فرح",
    engagement: "خطوبة",
    couple: "العروسين",
    first: "اسم العريس",
    second: "اسم العروسة",
    namesHint: "اكتبهم زي ما عايزينهم يظهروا في الدعوة بالظبط.",
    when: "الميعاد",
    date: "التاريخ",
    start: "يبدأ الساعة",
    end: "ينتهي الساعة",
    timeLabel: "صيغة الوقت (اختياري)",
    timeLabelHint: "مثلًا: الساعة السابعة مساءً. لو فاضي: الساعة 7:00 مساءً",
    where: "المكان",
    venue: "اسم القاعة / المكان",
    city: "المدينة (اختياري)",
    address: "العنوان (اختياري)",
    map: "لينك جوجل ماب",
    mapHint: "افتح المكان على جوجل ماب، اضغط مشاركة، والصق اللينك",
    dress: "اللبس (اختياري)",
    wording: "الكلام (اختياري)",
    wordingHint: "سيبه فاضي عشان يفضل كلام التصميم الأصلي.",
    intro: "جملة البداية، مثلًا: بمباركة عائلتيهما",
    tagline: "جملة الدعوة، مثلًا: يتشرفان بدعوتكم لحضور حفل زفافهما",
    message: "رسالة قصيرة أو بيت شعر",
    program: "البرنامج (اختياري)",
    programHint: "مثلًا: 7:00 مساءً · الاستقبال · مشروبات في الجنينة",
    addItem: "إضافة فقرة",
    remove: "حذف",
    time: "الوقت",
    title: "العنوان",
    detail: "تفاصيل (اختياري)",
    rsvp: "تأكيد الحضور",
    deadline: "جملة آخر ميعاد للتأكيد (اختياري)",
    media: "الصور والموسيقى",
    photos: `الصور (لحد ${MAX_PHOTOS}، JPG / PNG / WebP، 8 ميجا للصورة)`,
    music: "موسيقى أو فويس (اختياري، MP3 / M4A، 10 ميجا)",
    uploading: "جاري الرفع…",
    uploadFailed: "الرفع فشل. دوس إعادة، أو × عشان تشيلها.",
    retry: "إعادة",
    contact: "بيانات التواصل",
    contactHint: "هنبعت لينك الدعوة على الإيميل ده.",
    name: "اسمك",
    email: "الإيميل",
    phone: "الموبايل / واتساب",
    phoneHint: "تأكيد حضور الضيوف هيوصلك واتساب على الرقم ده.",
    notes: "عايز تقولنا حاجة تانية؟ (اختياري)",
    submit: "اذهب للدفع",
    sending: "لحظة…",
    preview: "شوف دعوتك قبل الإرسال",
    previewing: "بنجهز المعاينة…",
    previewTitle: "معاينة دعوتك",
    previewHint: "كده هتظهر لضيوفك. اعمل سكرول جوه عشان تشوف كل الأجزاء.",
    edit: "ارجع للتعديل",
    review: "بنراجع كل دعوة قبل ما تتنشر، غالبًا خلال يوم.",
  },
} as const;

type Copy = (typeof COPY)[Lang];

type Words = { ar: string; en: string };

/** Short field names used inside error sentences. */
const FIELD_NAMES: Record<string, Words> = {
  "couple.first": { ar: "اسم العريس", en: "the groom's name" },
  "couple.second": { ar: "اسم العروسة", en: "the bride's name" },
  date: { ar: "تاريخ الفرح", en: "the date" },
  startTime: { ar: "وقت البداية", en: "the start time" },
  endTime: { ar: "وقت النهاية", en: "the end time" },
  timeLabel: { ar: "جملة الوقت", en: "the time wording" },
  "venue.name": { ar: "اسم المكان", en: "the venue name" },
  "venue.city": { ar: "المدينة", en: "the city" },
  "venue.address": { ar: "العنوان", en: "the address" },
  "venue.mapUrl": { ar: "لينك جوجل ماب", en: "the Google Maps link" },
  dressCode: { ar: "اللبس", en: "the dress code" },
  intro: { ar: "جملة البداية", en: "the opening line" },
  tagline: { ar: "جملة الدعوة", en: "the invitation line" },
  message: { ar: "الرسالة", en: "the message" },
  "rsvp.deadline": { ar: "جملة آخر ميعاد للتأكيد", en: "the RSVP deadline" },
  "contact.name": { ar: "اسمك", en: "your name" },
  "contact.email": { ar: "الإيميل", en: "your email" },
  "contact.phone": { ar: "رقم موبايلك", en: "your phone number" },
  notes: { ar: "الملاحظات", en: "the notes" },
  gallery: { ar: "الصور", en: "the photos" },
  music: { ar: "الموسيقى", en: "the music" },
};

const PROGRAM_NAMES: Record<string, Words> = {
  time: { ar: "وقت الفقرة", en: "the time" },
  title: { ar: "عنوان الفقرة", en: "the title" },
  detail: { ar: "تفاصيل الفقرة", en: "the details" },
};

/** Fields where "invalid" has one clear cause worth spelling out. */
const INVALID_HINTS: Record<string, Words> = {
  date: { ar: "اختار تاريخ الفرح من النتيجة.", en: "Pick the date from the calendar." },
  startTime: { ar: "اختار وقت البداية، مثلًا 07:00 م.", en: "Pick a start time, e.g. 7:00 PM." },
  endTime: { ar: "اختار وقت النهاية، مثلًا 11:00 م.", en: "Pick an end time, e.g. 11:00 PM." },
  "venue.mapUrl": {
    ar: "اللينك مش صحيح. افتح المكان على جوجل ماب، دوس مشاركة، وانسخ اللينك اللي بيبدأ بـ https://",
    en: "That link isn't valid. Open the place in Google Maps, tap Share, and copy the link starting with https://",
  },
  "contact.email": {
    ar: "الإيميل مش صحيح. اكتبه بالشكل ده: name@gmail.com",
    en: "That email isn't valid. Write it like name@gmail.com",
  },
};

const PHONE_HINT: Words = {
  ar: "الرقم ناقص أو مش صحيح. اختار الدولة من العلم واكتب الرقم كامل، مثلًا 01001234567",
  en: "That number looks incomplete. Pick the country from the flag and type the full number, e.g. 01001234567",
};

function fieldName(path: string): Words {
  const [root, index, key] = path.split(".");
  if (root === "program" && key && PROGRAM_NAMES[key]) {
    const n = Number(index) + 1;
    return { ar: `${PROGRAM_NAMES[key].ar} رقم ${n}`, en: `${PROGRAM_NAMES[key].en} of item ${n}` };
  }
  return FIELD_NAMES[path] ?? { ar: "الخانة دي", en: "this field" };
}

/**
 * Turns the server's error code (see validate in ../actions) into a sentence
 * that names the field and says how to fix it.
 */
function errorText(path: string, code: string, value: string, lang: Lang): string {
  const [kind, n] = code.split(":");
  const name = fieldName(path)[lang];
  const ar = lang === "ar";
  const isPhone = path === "contact.phone";
  switch (kind) {
    case "required":
      if (path === "date" || path.endsWith("Time")) return ar ? `اختار ${name}.` : `Pick ${name}.`;
      return ar ? `اكتب ${name}، الخانة دي مطلوبة.` : `Please enter ${name}.`;
    case "tooLong": {
      const length = value.trim().length;
      return ar
        ? `${name} طويل (${length} حرف) والحد الأقصى ${n} حرف عشان شكل الدعوة ما يبوظش. اختصره شوية.`
        : `${name[0].toUpperCase()}${name.slice(1)} is too long (${length} characters). Keep it to ${n} so the invitation layout stays intact.`;
    }
    case "tooShort":
      if (isPhone) return PHONE_HINT[lang];
      return ar ? `${name} قصير، اكتب ${n} حروف على الأقل.` : `${name[0].toUpperCase()}${name.slice(1)} is too short. Use at least ${n} characters.`;
    case "wrongLang":
      if (ar) return n === "ar" ? `اكتب ${name} بحروف عربي، لأن الدعوة عربي.` : `اكتب ${name} بحروف إنجليزي، لأن الدعوة إنجليزي.`;
      return n === "ar"
        ? `Write ${name} in Arabic letters, because the invitation is in Arabic.`
        : `Write ${name} in English letters, because the invitation is in English.`;
    case "datePast":
      return ar ? "التاريخ ده عدى. اختار النهارده أو تاريخ جاي." : "That date has passed. Pick today or a future date.";
    case "dateFar":
      return ar
        ? `التاريخ ده بعيد أوي. اختار تاريخ خلال ${MAX_YEARS_AHEAD} سنين من النهارده.`
        : `That date is too far ahead. Pick one within ${MAX_YEARS_AHEAD} years.`;
    default:
      if (isPhone) return PHONE_HINT[lang];
      if (INVALID_HINTS[path]) return INVALID_HINTS[path][lang];
      return ar ? `${name} مكتوب غلط، راجعه تاني.` : `Please check ${name}.`;
  }
}

const input =
  "mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-[15px] text-ink outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/25";

function emptyForm(template: InviteTemplate, lang: Lang): InviteFormInput {
  return {
    template,
    lang,
    occasion: "wedding",
    couple: { first: "", second: "" },
    date: "",
    startTime: "19:00",
    endTime: "23:00",
    timeLabel: "",
    venue: { name: "", city: "", address: "", mapUrl: "" },
    dressCode: "",
    intro: "",
    tagline: "",
    message: "",
    program: [],
    rsvp: { whatsapp: "", deadline: "" },
    gallery: [],
    music: "",
    contact: { name: "", email: "", phone: "" },
    notes: "",
  };
}

type PendingUpload = {
  key: string;
  file: File;
  /** Local object URL, shown before the upload finishes. */
  preview: string;
  status: "uploading" | "error";
  error?: string;
};

/** Short reason for the customer; the full error goes to the console. */
function uploadError(error: unknown) {
  const text = error instanceof Error ? error.message : String(error);
  if (/content type|not allowed|format/i.test(text)) return "File type not supported.";
  if (/size|too large|exceed/i.test(text)) return "File is too large.";
  if (/too many/i.test(text)) return "Too many uploads, try again later.";
  return "";
}


export default function CreateForm({ template }: { template: InviteTemplate }) {
  const siteLang = useLang();
  const t: Copy = COPY[siteLang];
  const router = useRouter();
  const uploadId = useMemo(() => crypto.randomUUID(), []);
  const [form, setForm] = useState<InviteFormInput>(() => emptyForm(template, siteLang));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  /** Photos picked but not (yet) uploaded: shown at once from a local preview. */
  const [pendingPhotos, setPendingPhotos] = useState<PendingUpload[]>([]);
  const [musicUpload, setMusicUpload] = useState<PendingUpload | null>(null);
  const uploading =
    pendingPhotos.filter((item) => item.status === "uploading").length +
    (musicUpload?.status === "uploading" ? 1 : 0);
  const [pending, startTransition] = useTransition();
  const [draftId, setDraftId] = useState<string | null>(null);
  // Past days are greyed out in the picker; the server checks again.
  const [minDate] = useState(() => todayInCairo());
  const [maxDate] = useState(() => todayInCairo(MAX_YEARS_AHEAD));

  /** Immutable update at a dotted path, e.g. "couple.first". */
  function set(path: string, value: unknown) {
    // Editing a field clears its old error, and the program row's.
    setErrors((current) => {
      const stale = Object.keys(current).filter(
        (key) =>
          key === path ||
          key.startsWith(`${path}.`) ||
          (path === "lang" && current[key].startsWith("wrongLang")),
      );
      if (!stale.length) return current;
      const next = { ...current };
      for (const key of stale) delete next[key];
      return next;
    });
    setForm((current) => {
      const next = structuredClone(current) as Record<string, unknown>;
      const keys = path.split(".");
      let node = next;
      for (const key of keys.slice(0, -1)) node = node[key] as Record<string, unknown>;
      node[keys[keys.length - 1]] = value;
      return next as InviteFormInput;
    });
  }

  function get(path: string): string {
    let node: unknown = form;
    for (const key of path.split(".")) node = (node as Record<string, unknown>)?.[key];
    return typeof node === "string" ? node : "";
  }

  function field(path: string, label: string, props: Record<string, unknown> = {}, hint?: string) {
    const error = errors[path];
    return (
      <label className="block text-sm text-ink-muted">
        {label}
        <input
          {...props}
          className={`${input} ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500/25" : ""}`}
          value={get(path)}
          onChange={(event) => set(path, event.target.value)}
          aria-invalid={Boolean(error)}
        />
        {hint ? <span className="mt-1 block text-xs text-ink-muted/80">{hint}</span> : null}
        {error ? <span className="mt-1 block text-xs font-medium text-red-600">{errorText(path, error, get(path), siteLang)}</span> : null}
      </label>
    );
  }

  /** Flag + country code picker (Egypt by default) and the local number. */
  function phoneField(path: string, label: string, autoComplete?: string, hint?: string) {
    const error = errors[path];
    return (
      <div className="block text-sm text-ink-muted">
        <span>{label}</span>
        <PhoneInput
          value={get(path)}
          onChange={(value) => set(path, value)}
          lang={siteLang}
          invalid={Boolean(error)}
          inputClassName={input}
          autoComplete={autoComplete}
        />
        {hint ? <span className="mt-1 block text-xs text-ink-muted/80">{hint}</span> : null}
        {error ? <span className="mt-1 block text-xs font-medium text-red-600">{errorText(path, error, get(path), siteLang)}</span> : null}
      </div>
    );
  }

  function uploadOne(file: File, kind: "photo" | "music") {
    return uploadFile(file, kind, uploadId);
  }

  function uploadPhoto(item: PendingUpload) {
    setPendingPhotos((list) =>
      list.map((row) => (row.key === item.key ? { ...row, status: "uploading", error: undefined } : row)),
    );
    uploadOne(item.file, "photo")
      .then((url) => {
        setForm((current) => ({ ...current, gallery: [...(current.gallery ?? []), url] }));
        setPendingPhotos((list) => list.filter((row) => row.key !== item.key));
        URL.revokeObjectURL(item.preview);
      })
      .catch((error) => {
        console.warn("Photo upload failed", error);
        setPendingPhotos((list) =>
          list.map((row) => (row.key === item.key ? { ...row, status: "error", error: uploadError(error) } : row)),
        );
      });
  }

  function pickPhotos(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_PHOTOS - (form.gallery?.length ?? 0) - pendingPhotos.length;
    const items: PendingUpload[] = Array.from(files)
      .slice(0, Math.max(0, room))
      .map((file) => ({
        key: crypto.randomUUID(),
        file,
        preview: URL.createObjectURL(file),
        status: "uploading",
      }));
    setPendingPhotos((list) => [...list, ...items]);
    items.forEach(uploadPhoto);
  }

  function removePending(item: PendingUpload) {
    setPendingPhotos((list) => list.filter((row) => row.key !== item.key));
    URL.revokeObjectURL(item.preview);
  }

  function pickMusic(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const item: PendingUpload = { key: crypto.randomUUID(), file, preview: "", status: "uploading" };
    setMusicUpload(item);
    set("music", "");
    uploadOne(file, "music")
      .then((url) => {
        set("music", url);
        setMusicUpload(null);
      })
      .catch((error) => {
        console.warn("Music upload failed", error);
        setMusicUpload({ ...item, status: "error", error: uploadError(error) });
      });
  }

  function showErrors(result: { error: string; fields?: Record<string, string> }) {
    setDraftId(null);
    setErrors(result.fields ?? {});
    setMessage(result.error);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /** Step 1: check the form on the server and open the preview. */
  function preview(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    startTransition(async () => {
      const result = await previewInvite(form);
      if (!result.ok) return showErrors(result);
      setErrors({});
      setDraftId(result.draftId);
    });
  }

  /** Step 2: from the preview, go to the payment page. */
  function goToPayment() {
    if (!draftId) return;
    startTransition(() => router.push(`/create/pay/${draftId}`));
  }

  const program = form.program ?? [];
  const gallery = form.gallery ?? [];
  const busy = pending || uploading > 0;
  const errorKeys = Object.keys(errors);

  return (
    <form onSubmit={preview} className="space-y-6" noValidate>
      {message && errorKeys.length ? (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p className="font-medium">
            {siteLang === "ar"
              ? errorKeys.length === 1
                ? "في حاجة واحدة محتاجة تتصلح قبل ما نكمل:"
                : `في ${errorKeys.length} حاجات محتاجة تتصلح قبل ما نكمل:`
              : errorKeys.length === 1
                ? "One thing needs fixing before we continue:"
                : `${errorKeys.length} things need fixing before we continue:`}
          </p>
          <ul className="mt-1.5 list-disc space-y-0.5 ps-5">
            {errorKeys.map((path) => (
              <li key={path}>{errorText(path, errors[path], get(path), siteLang)}</li>
            ))}
          </ul>
        </div>
      ) : message ? (
        <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {message}
        </p>
      ) : null}

      <Section title={t.invitation}>
        <Choice
          label={t.inviteLang}
          hint={t.inviteLangHint}
          value={form.lang}
          options={[
            ["ar", "العربية"],
            ["en", "English"],
          ]}
          onChange={(value) => set("lang", value)}
        />
        <Choice
          label={t.occasion}
          value={form.occasion ?? "wedding"}
          options={[
            ["wedding", t.wedding],
            ["engagement", t.engagement],
          ]}
          onChange={(value) => set("occasion", value)}
        />
      </Section>

      <Section title={t.couple}>
        <Grid>
          {field("couple.first", t.first, { required: true, maxLength: 40, autoComplete: "off" })}
          {field("couple.second", t.second, { required: true, maxLength: 40, autoComplete: "off" }, t.namesHint)}
        </Grid>
      </Section>

      <Section title={t.when}>
        <Grid>
          {field("date", t.date, { type: "date", required: true, min: minDate, max: maxDate })}
          <div className="grid grid-cols-2 gap-3">
            {field("startTime", t.start, { type: "time", required: true })}
            {field("endTime", t.end, { type: "time", required: true })}
          </div>
        </Grid>
        {field("timeLabel", t.timeLabel, { maxLength: 80 }, t.timeLabelHint)}
      </Section>

      <Section title={t.where}>
        <Grid>
          {field("venue.name", t.venue, { required: true, maxLength: 80 })}
          {field("venue.city", t.city, { maxLength: 80 })}
        </Grid>
        {field("venue.address", t.address, { maxLength: 160 })}
        {field("venue.mapUrl", t.map, { type: "url", required: true, dir: "ltr", placeholder: "https://maps.app.goo.gl/…" }, t.mapHint)}
        {field("dressCode", t.dress, { maxLength: 80 })}
      </Section>

      <Section title={t.wording} hint={t.wordingHint}>
        {field("intro", t.intro, { maxLength: 80 })}
        {field("tagline", t.tagline, { maxLength: 120 })}
        <label className="block text-sm text-ink-muted">
          {t.message}
          <textarea
            className={`${input} min-h-20 ${errors.message ? "border-red-500 focus:border-red-500 focus:ring-red-500/25" : ""}`}
            maxLength={300}
            value={form.message ?? ""}
            onChange={(event) => set("message", event.target.value)}
            aria-invalid={Boolean(errors.message)}
          />
          {errors.message ? (
            <span className="mt-1 block text-xs font-medium text-red-600">
              {errorText("message", errors.message, form.message ?? "", siteLang)}
            </span>
          ) : null}
        </label>
      </Section>

      <Section title={t.program} hint={t.programHint}>
        {program.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-xl border border-ink/10 p-3 sm:grid-cols-[7rem_1fr_1fr_auto]">
            {(["time", "title", "detail"] as const).map((key) => (
              <input
                key={key}
                className={`${input} mt-0 ${errors[`program.${index}.${key}`] ? "border-red-500" : ""}`}
                placeholder={t[key]}
                maxLength={key === "detail" ? 80 : key === "title" ? 50 : 30}
                aria-invalid={Boolean(errors[`program.${index}.${key}`])}
                value={item[key] ?? ""}
                onChange={(event) => {
                  const next = program.map((row, i) => (i === index ? { ...row, [key]: event.target.value } : row));
                  set("program", next);
                }}
              />
            ))}
            <button
              type="button"
              aria-label={`${t.remove} ${index + 1}`}
              title={t.remove}
              className="inline-flex items-center justify-center gap-1.5 self-center rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-600 transition hover:border-red-300 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30 active:scale-95"
              onClick={() => set("program", program.filter((_, i) => i !== index))}
            >
              <LuTrash2 aria-hidden className="size-4" />
              <span className="sm:hidden">{t.remove}</span>
            </button>
            {(["time", "title", "detail"] as const).map((key) => {
              const path = `program.${index}.${key}`;
              return errors[path] ? (
                <span key={path} className="col-span-full block text-xs font-medium text-red-600">
                  {errorText(path, errors[path], item[key] ?? "", siteLang)}
                </span>
              ) : null;
            })}
          </div>
        ))}
        {program.length < MAX_PROGRAM ? (
          <button
            type="button"
            className="rounded-full border border-ink/15 px-4 py-2 text-sm text-ink hover:border-gold"
            onClick={() => set("program", [...program, { time: "", title: "", detail: "" }])}
          >
            + {t.addItem}
          </button>
        ) : null}
      </Section>

      <Section title={t.rsvp}>
        {field("rsvp.deadline", t.deadline, { maxLength: 80 })}
      </Section>

      <Section title={t.media}>
        <label className="block text-sm text-ink-muted">
          {t.photos}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={gallery.length + pendingPhotos.length >= MAX_PHOTOS}
            className={`${input} file:me-3 file:rounded-full file:border-0 file:bg-ivory-deep file:px-3 file:py-1`}
            onChange={(event) => {
              pickPhotos(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
        {gallery.length || pendingPhotos.length ? (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {gallery.map((src) => (
              <li key={src} className="relative aspect-square overflow-hidden rounded-lg bg-ivory-deep">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="size-full object-cover" />
                <button
                  type="button"
                  aria-label={t.remove}
                  className="absolute end-1 top-1 rounded-full bg-ink/70 px-2 text-xs text-white"
                  onClick={() => set("gallery", gallery.filter((url) => url !== src))}
                >
                  ×
                </button>
              </li>
            ))}
            {pendingPhotos.map((item) => (
              <li
                key={item.key}
                data-status={item.status}
                className={`relative aspect-square overflow-hidden rounded-lg bg-ivory-deep ${
                  item.status === "error" ? "ring-2 ring-rose" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.preview} alt="" className="size-full object-cover opacity-60" />
                <span className="absolute inset-0 flex items-center justify-center">
                  {item.status === "uploading" ? (
                    <span
                      aria-label={t.uploading}
                      className="size-7 animate-spin rounded-full border-2 border-white border-t-transparent"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => uploadPhoto(item)}
                      className="rounded-full bg-rose px-3 py-1 text-xs text-white"
                    >
                      {t.retry}
                    </button>
                  )}
                </span>
                <button
                  type="button"
                  aria-label={t.remove}
                  className="absolute end-1 top-1 rounded-full bg-ink/70 px-2 text-xs text-white"
                  onClick={() => removePending(item)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {pendingPhotos.some((item) => item.status === "error") ? (
          <p role="alert" className="text-sm text-rose">
            {t.uploadFailed}{" "}
            <span className="text-ink-muted">
              {pendingPhotos.find((item) => item.status === "error")?.error}
            </span>
          </p>
        ) : null}
        <label className="block text-sm text-ink-muted">
          {t.music}
          <input
            type="file"
            accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,.mp3,.m4a"
            className={`${input} file:me-3 file:rounded-full file:border-0 file:bg-ivory-deep file:px-3 file:py-1`}
            onChange={(event) => {
              pickMusic(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
        {form.music ? (
          <div className="flex items-center gap-2">
            {/* min-w-0: the player's built-in ~300px width would push the row off narrow phones. */}
            <audio controls src={form.music} className="h-10 w-full min-w-0 flex-1" />
            <button
              type="button"
              aria-label={t.remove}
              title={t.remove}
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 p-2.5 text-red-600 transition hover:border-red-300 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30 active:scale-95"
              onClick={() => set("music", "")}
            >
              <LuTrash2 aria-hidden className="size-4" />
            </button>
          </div>
        ) : null}
        {musicUpload?.status === "uploading" ? (
          <p className="text-sm text-ink-muted">
            {t.uploading} {musicUpload.file.name}
          </p>
        ) : null}
        {musicUpload?.status === "error" ? (
          <p role="alert" className="flex flex-wrap items-center gap-2 text-sm text-rose">
            {t.uploadFailed} <span className="text-ink-muted">{musicUpload.error}</span>
            <button type="button" aria-label={t.remove} className="underline" onClick={() => setMusicUpload(null)}>
              ×
            </button>
          </p>
        ) : null}
      </Section>

      <Section title={t.contact} hint={t.contactHint}>
        <Grid>
          {field("contact.name", t.name, { required: true, maxLength: 80, autoComplete: "name" })}
          {field("contact.email", t.email, { type: "email", required: true, dir: "ltr", autoComplete: "email" })}
          {phoneField("contact.phone", t.phone, "tel", t.phoneHint)}
        </Grid>
        <label className="block text-sm text-ink-muted">
          {t.notes}
          <textarea
            className={`${input} min-h-20`}
            maxLength={1000}
            value={form.notes ?? ""}
            onChange={(event) => set("notes", event.target.value)}
          />
        </label>
      </Section>

      <div className="space-y-3 pb-10">
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-ink px-6 py-3.5 text-base text-white transition hover:bg-ink/90 disabled:opacity-60"
        >
          {pending ? t.previewing : uploading > 0 ? t.uploading : t.preview}
        </button>
        <p className="text-center text-sm text-ink-muted">{t.review}</p>
      </div>

      {draftId ? (
        <PreviewDialog
          src={`/create/preview/${draftId}`}
          t={t}
          sending={pending}
          onClose={() => setDraftId(null)}
          onSend={goToPayment}
        />
      ) : null}
    </form>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-4 rounded-2xl border border-ink/10 bg-white/70 p-5 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
      <legend className="px-1 text-xs tracking-[0.2em] text-gold uppercase">{title}</legend>
      {hint ? <p className="-mt-1 text-sm text-ink-muted">{hint}</p> : null}
      {children}
    </fieldset>
  );
}

function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}

function Choice({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label}>
      <p className="text-sm text-ink-muted">{label}</p>
      <div className="mt-1.5 flex gap-2">
        {options.map(([key, text]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={value === key}
            onClick={() => onChange(key)}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              value === key ? "border-ink bg-ink text-white" : "border-ink/15 text-ink hover:border-gold"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
      {hint ? <p className="mt-1.5 text-xs text-ink-muted/80">{hint}</p> : null}
    </div>
  );
}

function PreviewDialog({
  src,
  t,
  sending,
  onClose,
  onSend,
}: {
  src: string;
  t: Copy;
  sending: boolean;
  onClose: () => void;
  onSend: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.previewTitle}
      className="fixed inset-0 z-[100] flex flex-col items-center bg-ink/70 p-3 backdrop-blur-sm sm:p-6"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <div className="flex w-full max-w-[440px] flex-1 flex-col overflow-hidden rounded-2xl bg-ivory shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate font-display text-lg text-ink">{t.previewTitle}</p>
            <p className="text-xs text-ink-muted">{t.previewHint}</p>
          </div>
        </div>
        <iframe src={src} title={t.previewTitle} className="w-full flex-1 bg-white" />
        <div className="grid grid-cols-2 gap-2 border-t border-ink/10 p-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-ink/20 px-4 py-3 text-sm text-ink"
          >
            {t.edit}
          </button>
          <button
            type="button"
            disabled={sending}
            onClick={onSend}
            autoFocus
            className="rounded-full bg-ink px-4 py-3 text-sm text-white disabled:opacity-60"
          >
            {sending ? t.sending : t.submit}
          </button>
        </div>
      </div>
    </div>
  );
}
