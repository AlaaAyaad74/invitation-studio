import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { LuArrowLeft, LuExternalLink, LuEye, LuMail, LuPencil, LuReceipt } from "react-icons/lu";
import { requireAdmin } from "@/lib/admin-auth";
import { freeSlug, getRequest } from "@/lib/invites/requests";
import { coupleTitle, suggestSlug } from "@/lib/invites/schema";
import { getSiteUrl } from "@/lib/site";
import { StatusBadge } from "../../status";
import ReviewForms from "./ReviewForms";

type PageProps = { params: Promise<{ id: string }> };

/** Same logo files as the customer's payment page (/create/pay). */
const PAYMENT = {
  // The InstaPay file is square with wide margins; cover crops them away.
  instapay: { label: "InstaPay", logo: "/payments-methods/instapay.webp", fit: "object-cover bg-white" },
  "vodafone-cash": { label: "Vodafone Cash", logo: "/payments-methods/vodafone-cash.webp", fit: "object-contain" },
} as const;

function Row({ label, children }: { label: string; children: ReactNode }) {
  if (children === "" || children === undefined || children === null) return null;
  return (
    <div className="grid gap-1 border-b border-ink/5 py-2.5 text-sm last:border-0 sm:grid-cols-[9rem_1fr] sm:gap-3">
      <dt className="text-ink-muted">{label}</dt>
      {/* Arabic keeps its direction but sits next to the label, not at the far edge. */}
      <dd className="break-words">
        <span dir="auto" className="inline-block max-w-full">
          {children}
        </span>
      </dd>
    </div>
  );
}

function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-xs font-medium tracking-wider text-gold uppercase">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const pill =
  "inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-4 py-2 text-sm text-ink transition hover:-translate-y-0.5 hover:border-gold hover:shadow-sm active:translate-y-0";
const smallLink =
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-ink underline-offset-2 transition hover:bg-ivory hover:underline";

export default async function AdminRequestPage({ params }: PageProps) {
  await requireAdmin();
  const { id } = await params;
  const request = await getRequest(id);
  if (!request) notFound();
  const { form } = request;
  const created = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Cairo",
  }).format(request.createdAt);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href={`/admin?status=${request.status}`}
            className="group inline-flex items-center gap-1.5 text-sm text-ink-muted transition hover:text-ink"
          >
            <LuArrowLeft aria-hidden className="size-4 transition group-hover:-translate-x-0.5" />
            Back
          </Link>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl" dir="auto">
            {coupleTitle(form.couple)}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <StatusBadge status={request.status} />
            <span>{form.template}</span>·<span>{form.lang === "ar" ? "Arabic" : "English"}</span>·
            <span className="capitalize">{form.occasion}</span>·<span>Sent {created}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/admin/requests/${request.id}/edit`} className={pill}>
            <LuPencil aria-hidden className="size-4" />
            Edit
          </Link>
          <Link href={`/admin/preview/${request.id}`} target="_blank" className={pill}>
            <LuEye aria-hidden className="size-4" />
            Preview
          </Link>
          {request.slug ? (
            <Link
              href={`/custom-templates/${encodeURIComponent(request.slug)}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-ink/85 hover:shadow-md active:translate-y-0"
            >
              <LuExternalLink aria-hidden className="size-4" />
              Live page
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          {/* Payment first: it decides approve or reject. */}
          <Section
            title="Payment"
            action={
              request.payment ? (
                <span
                  title={PAYMENT[request.payment.method].label}
                  className="relative block h-9 w-28 overflow-hidden rounded-lg border border-ink/10 shadow-sm"
                >
                  <Image
                    src={PAYMENT[request.payment.method].logo}
                    alt={PAYMENT[request.payment.method].label}
                    fill
                    unoptimized
                    className={PAYMENT[request.payment.method].fit}
                  />
                </span>
              ) : null
            }
          >
            {request.payment ? (
              <a
                href={request.payment.receipt}
                target="_blank"
                rel="noreferrer"
                className="group relative mt-1 inline-block overflow-hidden rounded-xl border border-ink/10"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={request.payment.receipt}
                  alt="Payment receipt"
                  className="max-h-96 transition duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-ink/70 py-2 text-xs text-white opacity-0 transition group-hover:opacity-100">
                  <LuReceipt aria-hidden className="size-3.5" />
                  Open full size
                </span>
              </a>
            ) : (
              <p className="text-sm text-ink-muted">No payment recorded (sent before the payment step).</p>
            )}
          </Section>

          <Section title="Couple & date">
            <dl>
              <Row label="Groom">{form.couple.first}</Row>
              <Row label="Bride">{form.couple.second}</Row>
              <Row label="Date">{`${form.date}, ${form.startTime} – ${form.endTime}`}</Row>
              <Row label="Time wording">{form.timeLabel}</Row>
            </dl>
          </Section>

          <Section title="Venue">
            <dl>
              <Row label="Venue">{form.venue.name}</Row>
              <Row label="City">{form.venue.city}</Row>
              <Row label="Address">{form.venue.address}</Row>
              <Row label="Map">
                <a href={form.venue.mapUrl} target="_blank" rel="noreferrer" dir="ltr" className={`${smallLink} -ms-2 break-all`}>
                  {form.venue.mapUrl}
                </a>
              </Row>
              <Row label="Dress code">{form.dressCode}</Row>
            </dl>
          </Section>

          {form.intro || form.tagline || form.message || form.program.length ? (
            <Section title="Wording & program">
              <dl>
                <Row label="Intro">{form.intro}</Row>
                <Row label="Tagline">{form.tagline}</Row>
                <Row label="Message">{form.message}</Row>
                <Row label="Program">
                  {form.program.length
                    ? form.program.map((item, index) => (
                        <span key={index} className="block">
                          {item.time} · {item.title}
                          {item.detail ? ` · ${item.detail}` : ""}
                        </span>
                      ))
                    : ""}
                </Row>
              </dl>
            </Section>
          ) : null}

          <Section title="RSVP & contact">
            <dl>
              <Row label="RSVP WhatsApp">
                <a href={`https://wa.me/${form.rsvp.whatsapp}`} target="_blank" rel="noreferrer" dir="ltr" className={`${smallLink} -ms-2`}>
                  <FaWhatsapp aria-hidden className="size-3.5 text-[#25D366]" />+{form.rsvp.whatsapp}
                </a>
              </Row>
              <Row label="RSVP deadline">{form.rsvp.deadline}</Row>
              <Row label="Customer">{form.contact.name}</Row>
              <Row label="Email">
                <a href={`mailto:${form.contact.email}`} dir="ltr" className={`${smallLink} -ms-2`}>
                  <LuMail aria-hidden className="size-3.5" />
                  {form.contact.email}
                </a>
              </Row>
              <Row label="Phone">
                <a href={`https://wa.me/${form.contact.phone}`} target="_blank" rel="noreferrer" dir="ltr" className={`${smallLink} -ms-2`}>
                  <FaWhatsapp aria-hidden className="size-3.5 text-[#25D366]" />+{form.contact.phone}
                </a>
              </Row>
              <Row label="Notes">{form.notes}</Row>
              <Row label="Reject reason">{request.rejectReason}</Row>
              <Row label="Link">{request.slug ? `/custom-templates/${request.slug}` : ""}</Row>
            </dl>
          </Section>

          <Section title={`Photos (${form.gallery.length})${form.music ? " & music" : ""}`}>
            {form.gallery.length ? (
              <ul className="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {form.gallery.map((src) => (
                  <li key={src}>
                    <a href={src} target="_blank" rel="noreferrer" className="group block overflow-hidden rounded-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt=""
                        className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-muted">None, the template&apos;s sample photos will show.</p>
            )}
            {form.music ? <audio controls src={form.music} className="mt-4 w-full" /> : null}
          </Section>
        </div>

        <ReviewForms
          id={request.id}
          suggestedSlug={request.slug ?? (await freeSlug(suggestSlug(form)))}
          canApprove={request.status !== "approved"}
          canReject={request.status !== "rejected"}
          customer={{ name: form.contact.name, phone: form.contact.phone, lang: form.lang, couple: coupleTitle(form.couple) }}
          siteUrl={getSiteUrl()}
        />
      </div>
    </div>
  );
}
