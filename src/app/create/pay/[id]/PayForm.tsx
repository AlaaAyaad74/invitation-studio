"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { LuCheck, LuCopy, LuImageUp, LuLoaderCircle, LuX } from "react-icons/lu";
import type { Lang } from "@/lib/i18n";
import { uploadFile } from "@/lib/upload-client";
import { submitPaidRequest, type PayError } from "../../actions";

/** Where customers send the money, by InstaPay or Vodafone Cash. */
const PAY_NUMBER = "01025247221";

type Method = "instapay" | "vodafone-cash";

/**
 * How each app shows our receiver's name, so customers can check before sending.
 * Payment images are small lossless WebP files, served as-is (unoptimized):
 * next/image would re-encode them at quality 75.
 */
const RECEIVER: Record<Method, string> = {
  instapay: "/payments-methods/receiver-instapay.webp",
  "vodafone-cash": "/payments-methods/receiver-vodafone-cash.webp",
};

const COPY = {
  en: {
    amount: "Amount",
    method: "Pay with",
    instapay: "InstaPay",
    vodafone: "Vodafone Cash",
    sendTo: "Send the amount to this number",
    copy: "Copy",
    copied: "Copied",
    steps: {
      instapay: "Open InstaPay, choose Send money › Mobile number, and send the amount to the number above.",
      "vodafone-cash": "Dial *9# or open the Vodafone Cash app, choose Send money, and send the amount to the number above.",
    },
    receiver: "Before you confirm, the receiver's name should look like this:",
    receiverAlt: "Receiver name shown in the app",
    receipt: "Screenshot of the transfer",
    receiptHint: "JPG, PNG or WebP, up to 8 MB.",
    pick: "Upload the screenshot",
    change: "Change",
    uploading: "Uploading…",
    send: "Send for review",
    sending: "Sending…",
    needReceipt: "Upload the transfer screenshot first.",
    errors: {
      expired: "This page has expired. Please fill in the form again.",
      method: "Choose how you paid.",
      receipt: "Upload the transfer screenshot again.",
      limit: "Too many requests. Please try again in an hour.",
      save: "We couldn't send your request. Please try again.",
      upload: "The screenshot didn't upload. Try again, or use a JPG / PNG under 8 MB.",
    } satisfies Record<PayError | "upload", string>,
    doneTitle: "Your request is on its way!",
    doneLead: "We'll review your invitation and payment. As soon as it's live, we'll send you the link on:",
    whatsapp: "WhatsApp",
    email: "Email",
    home: "Back to the templates",
  },
  ar: {
    amount: "المبلغ",
    method: "هتدفع بـ",
    instapay: "إنستاباي",
    vodafone: "فودافون كاش",
    sendTo: "حوّل المبلغ على الرقم ده",
    copy: "نسخ",
    copied: "اتنسخ",
    steps: {
      instapay: "افتح إنستاباي، اختار تحويل فلوس ‹ رقم موبايل، وحوّل المبلغ على الرقم اللي فوق.",
      "vodafone-cash": "اطلب ‎*9#‎ أو افتح تطبيق فودافون كاش، اختار تحويل أموال، وحوّل المبلغ على الرقم اللي فوق.",
    },
    receiver: "قبل ما تأكد التحويل، اسم المستلم هيظهرلك كده:",
    receiverAlt: "اسم المستلم في التطبيق",
    receipt: "سكرين شوت التحويل",
    receiptHint: "JPG أو PNG أو WebP، لحد 8 ميجا.",
    pick: "ارفع سكرين شوت التحويل",
    change: "تغيير",
    uploading: "جاري الرفع…",
    send: "ابعت للمراجعة",
    sending: "جاري الإرسال…",
    needReceipt: "ارفع سكرين شوت التحويل الأول.",
    errors: {
      expired: "الصفحة دي انتهت. املا الفورم تاني من فضلك.",
      method: "اختار طريقة الدفع.",
      receipt: "ارفع سكرين شوت التحويل تاني.",
      limit: "طلبات كتير. جرب تاني بعد ساعة.",
      save: "معرفناش نبعت طلبك. جرب تاني.",
      upload: "السكرين شوت ما اترفعش. جرب تاني، أو استخدم صورة JPG / PNG أقل من 8 ميجا.",
    } satisfies Record<PayError | "upload", string>,
    doneTitle: "طلبك وصل!",
    doneLead: "هنراجع الدعوة والتحويل، وأول ما الدعوة تبقى متاحة هنبعتلك اللينك على:",
    whatsapp: "واتساب",
    email: "الإيميل",
    home: "ارجع للتصميمات",
  },
} as const;

type Props = {
  draftId: string;
  lang: Lang;
  price: string;
  originalPrice: string;
  /** Customer's own WhatsApp number (digits, country code first) and email. */
  whatsapp: string;
  email: string;
};

export default function PayForm({ draftId, lang, price, originalPrice, whatsapp, email }: Props) {
  const t = COPY[lang];
  const [method, setMethod] = useState<Method>("instapay");
  const [copied, setCopied] = useState(false);
  const [receipt, setReceipt] = useState<{ preview: string; url?: string; uploading: boolean } | null>(null);
  const [error, setError] = useState("");
  const [sending, startSending] = useTransition();
  const [done, setDone] = useState(false);

  useEffect(() => () => {
    if (receipt?.preview) URL.revokeObjectURL(receipt.preview);
  }, [receipt?.preview]);

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(PAY_NUMBER);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the number is on screen to copy by hand.
    }
  }

  function pickReceipt(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setError("");
    const preview = URL.createObjectURL(file);
    setReceipt({ preview, uploading: true });
    uploadFile(file, "receipt", draftId)
      .then((url) => setReceipt((current) => (current?.preview === preview ? { ...current, url, uploading: false } : current)))
      .catch((uploadError) => {
        console.warn("Receipt upload failed", uploadError);
        setReceipt(null);
        setError(t.errors.upload);
      });
  }

  function send() {
    if (!receipt?.url) {
      setError(t.needReceipt);
      return;
    }
    setError("");
    startSending(async () => {
      const result = await submitPaidRequest({ draftId, method, receipt: receipt.url });
      if (result.ok) setDone(true);
      else setError(t.errors[result.error]);
    });
  }

  const methods: { key: Method; label: string; logo: string; fit: string }[] = [
    // The InstaPay file is square with wide margins; cover crops them away.
    { key: "instapay", label: t.instapay, logo: "/payments-methods/instapay.webp", fit: "object-cover bg-white" },
    { key: "vodafone-cash", label: t.vodafone, logo: "/payments-methods/vodafone-cash.webp", fit: "object-contain" },
  ];

  return (
    <div className="mt-8 space-y-6">
      {/* Amount */}
      <div className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/70 p-5">
        <span className="text-sm text-ink-muted">{t.amount}</span>
        <span className="flex items-baseline gap-2">
          <s className="text-sm text-ink-muted">{originalPrice}</s>
          <span className="font-display text-3xl text-ink">{price}</span>
        </span>
      </div>

      {/* Method */}
      <fieldset className="rounded-2xl border border-ink/10 bg-white/70 p-5">
        <legend className="px-2 text-sm text-gold">{t.method}</legend>
        <div className="grid grid-cols-2 gap-3">
          {methods.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={method === item.key}
              onClick={() => setMethod(item.key)}
              className={`relative flex flex-col items-center gap-2 rounded-xl border-2 p-2.5 transition ${
                method === item.key ? "border-ink bg-white shadow-md" : "border-ink/10 bg-white/60 opacity-70 hover:border-gold hover:opacity-100"
              }`}
            >
              <span className="relative block aspect-[3.2/1] w-full overflow-hidden rounded-lg">
                <Image src={item.logo} alt="" fill unoptimized className={item.fit} />
              </span>
              <span className="text-xs font-medium text-ink">{item.label}</span>
              {method === item.key ? (
                <span className="absolute -end-2 -top-2 rounded-full bg-ink p-1 text-white shadow">
                  <LuCheck aria-hidden className="size-3" strokeWidth={3} />
                </span>
              ) : null}
            </button>
          ))}
        </div>

        <p className="mt-5 text-sm text-ink">{t.receiver}</p>
        {/* Screenshot of the receiver's name as each app shows it. */}
        <span className="relative mt-2 block aspect-[4/1] w-full overflow-hidden rounded-xl border border-ink/10 bg-white">
          <Image
            key={method}
            src={RECEIVER[method]}
            alt={t.receiverAlt}
            fill
            unoptimized
            className="object-contain p-2"
          />
        </span>

        <p className="mt-5 text-sm text-ink-muted">{t.sendTo}</p>
        <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-gold/40 bg-ivory px-4 py-3">
          <span dir="ltr" className="font-display text-2xl tracking-wider text-ink tabular-nums">
            {PAY_NUMBER}
          </span>
          <button
            type="button"
            onClick={copyNumber}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 text-xs text-ink hover:border-gold"
          >
            {copied ? <LuCheck aria-hidden className="size-3.5 text-green-600" /> : <LuCopy aria-hidden className="size-3.5" />}
            {copied ? t.copied : t.copy}
          </button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">{t.steps[method]}</p>
      </fieldset>

      {/* Receipt */}
      <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
        <p className="text-sm text-ink">{t.receipt}</p>
        <p className="mt-1 text-xs text-ink-muted">{t.receiptHint}</p>
        {receipt ? (
          <div className="mt-4 flex items-center gap-4">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-xl border border-ink/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={receipt.preview} alt="" className="size-full object-cover" />
              {receipt.uploading ? (
                <span className="absolute inset-0 flex items-center justify-center bg-white/70">
                  <LuLoaderCircle aria-label={t.uploading} className="size-6 animate-spin text-ink" />
                </span>
              ) : (
                <span className="absolute end-1 top-1 rounded-full bg-green-600 p-0.5 text-white">
                  <LuCheck aria-hidden className="size-3.5" />
                </span>
              )}
            </div>
            <label className="cursor-pointer text-sm text-ink underline">
              {t.change}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => pickReceipt(e.target.files)} />
            </label>
          </div>
        ) : (
          <label className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-ink/15 px-4 py-8 text-sm text-ink transition hover:border-gold">
            <LuImageUp aria-hidden className="size-7 text-gold" />
            {t.pick}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => pickReceipt(e.target.files)} />
          </label>
        )}
      </div>

      {error ? (
        <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={send}
        disabled={sending || !receipt?.url}
        className="w-full rounded-full bg-ink px-6 py-4 text-white transition disabled:opacity-50"
      >
        {sending ? t.sending : receipt?.uploading ? t.uploading : t.send}
      </button>

      {done ? (
        <div role="dialog" aria-modal="true" aria-labelledby="pay-done-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-3xl bg-ivory p-8 text-center shadow-2xl">
            <Link href="/#templates" aria-label={t.home} className="absolute end-4 top-4 text-ink-muted hover:text-ink">
              <LuX aria-hidden className="size-5" />
            </Link>
            <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-green-100">
              <span className="flex size-14 items-center justify-center rounded-full bg-green-600 text-white">
                <LuCheck aria-hidden className="size-8" strokeWidth={3} />
              </span>
            </span>
            <h2 id="pay-done-title" className="mt-5 font-display text-2xl text-ink">
              {t.doneTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">{t.doneLead}</p>
            <ul className="mt-4 space-y-2 text-sm text-ink">
              <li className="rounded-xl bg-white px-4 py-2">
                {t.whatsapp}: <span dir="ltr">+{whatsapp}</span>
              </li>
              <li className="rounded-xl bg-white px-4 py-2">
                {t.email}: <span dir="ltr">{email}</span>
              </li>
            </ul>
            <Link href="/#templates" className="mt-6 inline-block w-full rounded-full bg-ink px-6 py-3 text-white">
              {t.home}
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
