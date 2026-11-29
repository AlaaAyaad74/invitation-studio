import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { getRequest } from "@/lib/invites/requests";
import { coupleTitle, suggestSlug } from "@/lib/invites/schema";
import ReviewForms from "./ReviewForms";

type PageProps = { params: Promise<{ id: string }> };

function Row({ label, children }: { label: string; children: ReactNode }) {
  if (children === "" || children === undefined || children === null) return null;
  return (
    <div className="grid grid-cols-[9rem_1fr] gap-3 border-b border-ink/5 py-2 text-sm last:border-0">
      <dt className="text-ink-muted">{label}</dt>
      <dd dir="auto" className="break-words">{children}</dd>
    </div>
  );
}

export default async function AdminRequestPage({ params }: PageProps) {
  await requireAdmin();
  const { id } = await params;
  const request = await getRequest(id);
  if (!request) notFound();
  const { form } = request;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href={`/admin?status=${request.status}`} className="text-sm text-ink-muted hover:text-ink">
            ← Back
          </Link>
          <h1 className="mt-1 font-display text-3xl" dir="auto">
            {coupleTitle(form.couple)}
          </h1>
          <p className="text-sm text-ink-muted">
            {form.template} · {form.lang} · {form.occasion} ·{" "}
            <span className="font-medium text-ink">{request.status}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/admin/preview/${request.id}`}
            target="_blank"
            className="rounded-full border border-ink/15 bg-white px-4 py-2 text-sm hover:border-gold"
          >
            Preview ↗
          </Link>
          {request.slug ? (
            <Link
              href={`/custom-templates/${encodeURIComponent(request.slug)}`}
              target="_blank"
              className="rounded-full bg-ink px-4 py-2 text-sm text-white"
            >
              Live page ↗
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <dl className="rounded-2xl border border-ink/10 bg-white p-5">
            <Row label="Groom">{form.couple.first}</Row>
            <Row label="Bride">{form.couple.second}</Row>
            <Row label="Date">{`${form.date}, ${form.startTime} – ${form.endTime}`}</Row>
            <Row label="Time wording">{form.timeLabel}</Row>
            <Row label="Venue">{form.venue.name}</Row>
            <Row label="City">{form.venue.city}</Row>
            <Row label="Address">{form.venue.address}</Row>
            <Row label="Map">
              <a href={form.venue.mapUrl} target="_blank" rel="noreferrer" className="underline">
                {form.venue.mapUrl}
              </a>
            </Row>
            <Row label="Dress code">{form.dressCode}</Row>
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
            <Row label="RSVP WhatsApp">{`+${form.rsvp.whatsapp}`}</Row>
            <Row label="RSVP deadline">{form.rsvp.deadline}</Row>
            <Row label="Contact">{`${form.contact.name} · ${form.contact.email} · +${form.contact.phone}`}</Row>
            <Row label="Notes">{form.notes}</Row>
            <Row label="Reject reason">{request.rejectReason}</Row>
            <Row label="Link">{request.slug ? `/custom-templates/${request.slug}` : ""}</Row>
          </dl>

          <section className="rounded-2xl border border-ink/10 bg-white p-5">
            <h2 className="mb-3 font-display text-xl">Photos ({form.gallery.length})</h2>
            {form.gallery.length ? (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {form.gallery.map((src) => (
                  <li key={src}>
                    <a href={src} target="_blank" rel="noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="aspect-square w-full rounded-lg object-cover" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-muted">None, the template&apos;s sample photos will show.</p>
            )}
            {form.music ? <audio controls src={form.music} className="mt-4 w-full" /> : null}
          </section>
        </div>

        <ReviewForms
          id={request.id}
          suggestedSlug={request.slug ?? suggestSlug(form)}
          canApprove={request.status !== "approved"}
          canReject={request.status !== "rejected"}
        />
      </div>
    </div>
  );
}
