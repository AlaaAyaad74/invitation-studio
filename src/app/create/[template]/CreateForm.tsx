"use client";

import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import type { Lang } from "@/lib/i18n";
import {
  MAX_PHOTOS,
  MAX_PROGRAM,
  MAX_YEARS_AHEAD,
  todayInCairo,
  type InviteFormInput,
  type InviteTemplate,
} from "@/lib/invites/schema";
import { previewInvite, submitInviteRequest } from "../actions";

const COPY = {
  en: {
    invitation: "Invitation",
    inviteLang: "Invitation language",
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
    whatsapp: "WhatsApp number for RSVPs (with country code)",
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
    phone: "Phone / WhatsApp (with country code)",
    notes: "Anything else we should know? (optional)",
    submit: "Send for review",
    sending: "Sending…",
    preview: "Preview my invitation",
    previewing: "Building preview…",
    previewTitle: "Your invitation preview",
    previewHint: "This is how your guests will see it. Scroll inside to check every section.",
    edit: "Back to edit",
    openTab: "Open in new tab",
    review: "We review every invitation before it goes live, usually within a day.",
  },
  ar: {
    invitation: "الدعوة",
    inviteLang: "لغة الدعوة",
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
    whatsapp: "رقم واتساب لتأكيد الحضور (بكود الدولة)",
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
    phone: "الموبايل / واتساب (بكود الدولة)",
    notes: "عايز تقولنا حاجة تانية؟ (اختياري)",
    submit: "ابعت للمراجعة",
    sending: "جاري الإرسال…",
    preview: "شوف دعوتك قبل الإرسال",
    previewing: "بنجهز المعاينة…",
    previewTitle: "معاينة دعوتك",
    previewHint: "كده هتظهر لضيوفك. اعمل سكرول جوه عشان تشوف كل الأجزاء.",
    edit: "ارجع للتعديل",
    openTab: "افتح في صفحة جديدة",
    review: "بنراجع كل دعوة قبل ما تتنشر، غالبًا خلال يوم.",
  },
} as const;

type Copy = (typeof COPY)[Lang];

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
  if (/content type|not allowed/i.test(text)) return "File type not supported.";
  if (/size|too large|exceed/i.test(text)) return "File is too large.";
  if (/too many/i.test(text)) return "Too many uploads, try again later.";
  return "";
}

function safeName(file: File) {
  return file.name.toLowerCase().replace(/[^\w.-]+/g, "-").slice(-60) || "file";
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
          className={`${input} ${error ? "border-rose" : ""}`}
          value={get(path)}
          onChange={(event) => set(path, event.target.value)}
          aria-invalid={Boolean(error)}
        />
        {hint ? <span className="mt-1 block text-xs text-ink-muted/80">{hint}</span> : null}
        {error ? <span className="mt-1 block text-xs text-rose">{error}</span> : null}
      </label>
    );
  }

  async function uploadOne(file: File, kind: "photo" | "music") {
    const blob = await upload(`requests/${uploadId}/${kind}-${safeName(file)}`, file, {
      access: "public",
      handleUploadUrl: "/api/upload",
      contentType: file.type,
    });
    return blob.url;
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
        console.error("Photo upload failed", error);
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
        console.error("Music upload failed", error);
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

  /** Step 2: from the preview, send the request for review. */
  function submit() {
    setMessage("");
    startTransition(async () => {
      const result = await submitInviteRequest(form);
      if (result.ok) {
        router.push("/create/done");
        return;
      }
      showErrors(result);
    });
  }

  const program = form.program ?? [];
  const gallery = form.gallery ?? [];
  const busy = pending || uploading > 0;

  return (
    <form onSubmit={preview} className="space-y-6" noValidate>
      {message ? (
        <p role="alert" className="rounded-xl border border-rose/40 bg-rose-soft/40 px-4 py-3 text-sm text-ink">
          {message}
        </p>
      ) : null}

      <Section title={t.invitation}>
        <Choice
          label={t.inviteLang}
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
            className={`${input} min-h-20`}
            maxLength={300}
            value={form.message ?? ""}
            onChange={(event) => set("message", event.target.value)}
          />
        </label>
      </Section>

      <Section title={t.program} hint={t.programHint}>
        {program.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-xl border border-ink/10 p-3 sm:grid-cols-[7rem_1fr_1fr_auto]">
            {(["time", "title", "detail"] as const).map((key) => (
              <input
                key={key}
                className={`${input} mt-0 ${errors[`program.${index}.${key}`] ? "border-rose" : ""}`}
                placeholder={t[key]}
                maxLength={key === "detail" ? 80 : 50}
                value={item[key] ?? ""}
                onChange={(event) => {
                  const next = program.map((row, i) => (i === index ? { ...row, [key]: event.target.value } : row));
                  set("program", next);
                }}
              />
            ))}
            <button
              type="button"
              className="rounded-xl px-3 py-2 text-sm text-rose hover:bg-rose-soft/40"
              onClick={() => set("program", program.filter((_, i) => i !== index))}
            >
              {t.remove}
            </button>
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
        <Grid>
          {field("rsvp.whatsapp", t.whatsapp, { type: "tel", required: true, dir: "ltr", placeholder: "201001234567" })}
          {field("rsvp.deadline", t.deadline, { maxLength: 80 })}
        </Grid>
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
          <div className="flex items-center gap-3">
            <audio controls src={form.music} className="h-10 flex-1" />
            <button type="button" className="text-sm text-rose" onClick={() => set("music", "")}>
              {t.remove}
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
          {field("contact.phone", t.phone, { type: "tel", required: true, dir: "ltr", autoComplete: "tel" })}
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
          onSend={submit}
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
  value,
  options,
  onChange,
}: {
  label: string;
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
          <a href={src} target="_blank" rel="noreferrer" className="shrink-0 text-xs text-ink underline">
            {t.openTab}
          </a>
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
