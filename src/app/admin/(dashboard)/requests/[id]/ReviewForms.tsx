"use client";

import { useActionState, useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { LuCheck, LuCopy, LuExternalLink, LuLoaderCircle, LuMail, LuTriangleAlert, LuX } from "react-icons/lu";
import { MIN_REJECT_REASON } from "@/lib/admin-rules";
import { approveAction, rejectAction, type ActionState } from "../../../actions";

const input =
  "mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-ink outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/25";

const card = "space-y-4 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm";

function Message({ state }: { state: ActionState }) {
  if (state.error)
    return (
      <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
        <LuTriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
        {state.error}
      </p>
    );
  if (state.notice && !state.published) return <p className="text-sm text-sage-deep">{state.notice}</p>;
  return null;
}

type Props = {
  id: string;
  suggestedSlug: string;
  canApprove: boolean;
  canReject: boolean;
  /** Customer details, for the WhatsApp message in the success modal. */
  customer: { name: string; phone: string; lang: "ar" | "en"; couple: string };
  siteUrl: string;
};

export default function ReviewForms({ id, suggestedSlug, canApprove, canReject, customer, siteUrl }: Props) {
  const [approveState, approve, approving] = useActionState<ActionState, FormData>(approveAction.bind(null, id), {});
  const [rejectState, reject, rejecting] = useActionState<ActionState, FormData>(rejectAction.bind(null, id), {});
  const [slug, setSlug] = useState(suggestedSlug);
  const [reason, setReason] = useState("");
  const reasonLength = reason.trim().length;
  const reasonOk = reasonLength > MIN_REJECT_REASON;
  // The approval result that the success modal was closed for.
  const [closedFor, setClosedFor] = useState<ActionState | null>(null);
  const showModal = Boolean(approveState.published) && closedFor !== approveState;

  return (
    <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
      {canApprove ? (
        <form action={approve} className={card}>
          <div>
            <h2 className="font-display text-xl">Approve &amp; publish</h2>
            <p className="mt-1 text-xs text-ink-muted">The invitation goes live and the customer gets the link by email.</p>
          </div>
          <label className="block text-sm text-ink-muted">
            Link
            <input
              name="slug"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              required
              dir="ltr"
              className={input}
            />
          </label>
          <p dir="ltr" className="truncate rounded-lg bg-ivory px-3 py-2 text-xs text-ink-muted">
            {siteUrl}/custom-templates/<span className="font-medium text-ink">{slug || "…"}</span>
          </p>
          <Message state={approveState} />
          <button
            disabled={approving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-ink/85 hover:shadow-md active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
          >
            {approving ? <LuLoaderCircle aria-hidden className="size-4 animate-spin" /> : <LuCheck aria-hidden className="size-4" />}
            {approving ? "Publishing…" : "Approve and email link"}
          </button>
        </form>
      ) : (
        <Message state={approveState} />
      )}

      {canReject ? (
        <form action={reject} className={card}>
          <div>
            <h2 className="font-display text-xl">Reject</h2>
            <p className="mt-1 text-xs text-ink-muted">A live invitation goes offline and its link is freed.</p>
          </div>
          <label className="block text-sm text-ink-muted">
            Reason (sent to the customer)
            <textarea
              name="reason"
              maxLength={1000}
              required
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className={`${input} min-h-24`}
            />
          </label>
          <p className={`-mt-2 text-xs ${reasonOk ? "text-green-700" : "text-ink-muted"}`}>
            {reasonOk ? "✓ Reason is long enough." : `Write a reason of at least ${MIN_REJECT_REASON + 1} characters (${reasonLength}/${MIN_REJECT_REASON + 1}).`}
          </p>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" name="notify" defaultChecked className="size-4 accent-ink" /> Email the customer
          </label>
          <Message state={rejectState} />
          <button
            disabled={rejecting || !reasonOk}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-300 px-5 py-3 text-red-700 transition hover:border-red-600 hover:bg-red-600 hover:text-white active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
            onClick={(event) => {
              if (!confirm("Reject this request? A live invitation goes offline.")) event.preventDefault();
            }}
          >
            {rejecting ? <LuLoaderCircle aria-hidden className="size-4 animate-spin" /> : <LuX aria-hidden className="size-4" />}
            {rejecting ? "Rejecting…" : "Reject"}
          </button>
        </form>
      ) : (
        <Message state={rejectState} />
      )}

      {showModal && approveState.published ? (
        <PublishedModal
          url={approveState.published.url}
          emailed={approveState.published.emailed}
          emailError={approveState.published.emailError}
          customer={customer}
          onClose={() => setClosedFor(approveState)}
        />
      ) : null}
    </div>
  );
}

function PublishedModal({
  url,
  emailed,
  emailError,
  customer,
  onClose,
}: {
  url: string;
  emailed: boolean;
  emailError?: string;
  customer: Props["customer"];
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const text =
    customer.lang === "ar"
      ? `أهلًا ${customer.name}،\nدعوة ${customer.couple} بقت جاهزة 🎉\n${url}\nألف مبروك!`
      : `Hello ${customer.name},\n${customer.couple}'s invitation is live 🎉\n${url}\nCongratulations!`;
  const whatsapp = `https://wa.me/${customer.phone}?text=${encodeURIComponent(text)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the link is on screen to copy by hand.
    }
  }

  const secondary =
    "inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2.5 text-sm text-ink transition hover:border-gold hover:bg-ivory active:scale-[0.98]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="published-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-3xl bg-ivory p-7 text-center shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute end-4 top-4 rounded-full p-1.5 text-ink-muted transition hover:bg-ink/5 hover:text-ink"
        >
          <LuX aria-hidden className="size-5" />
        </button>
        <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-green-100">
          <span className="flex size-14 items-center justify-center rounded-full bg-green-600 text-white">
            <LuCheck aria-hidden className="size-8" strokeWidth={3} />
          </span>
        </span>
        <h2 id="published-title" className="mt-5 font-display text-2xl">
          Invitation published
        </h2>
        <p className="mt-2 text-sm text-ink-muted" dir="auto">
          {customer.couple}
        </p>

        <div className="mt-5 flex items-center gap-2 rounded-xl border border-ink/10 bg-white p-2 ps-3">
          <span dir="ltr" className="min-w-0 flex-1 truncate text-start text-sm text-ink">
            {url}
          </span>
          <button type="button" onClick={copy} className={`${secondary} shrink-0 px-3 py-1.5 text-xs`}>
            {copied ? <LuCheck aria-hidden className="size-3.5 text-green-600" /> : <LuCopy aria-hidden className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <p className={`mt-3 flex items-center justify-center gap-1.5 text-xs ${emailed ? "text-green-700" : "text-red-700"}`}>
          {emailed ? <LuMail aria-hidden className="size-3.5" /> : <LuTriangleAlert aria-hidden className="size-3.5" />}
          {emailed ? "Link emailed to the customer." : "The email failed. Send the link on WhatsApp."}
        </p>
        {!emailed && emailError ? (
          <p dir="ltr" className="mt-1 text-[11px] text-ink-muted">
            Reason: {emailError}
          </p>
        ) : null}

        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <a
            href={whatsapp}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1ebe5b] hover:shadow-md active:scale-[0.98]"
          >
            <FaWhatsapp aria-hidden className="size-4" />
            Send on WhatsApp
          </a>
          <a href={url} target="_blank" rel="noreferrer" className={secondary}>
            <LuExternalLink aria-hidden className="size-4" />
            Open invitation
          </a>
        </div>
      </div>
    </div>
  );
}
