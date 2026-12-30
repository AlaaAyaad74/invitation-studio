"use client";

import Link from "next/link";
import { startTransition, useActionState, type ReactNode } from "react";
import { LuCheck, LuLoaderCircle, LuTriangleAlert } from "react-icons/lu";
import type { InviteForm } from "@/lib/invites/schema";
import { editAction, type ActionState } from "../../../../actions";

const input =
  "mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-ink outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/25";

function valueAt(form: InviteForm, path: string): string {
  let node: unknown = form;
  for (const key of path.split(".")) node = (node as Record<string, unknown>)?.[key];
  return typeof node === "string" ? node : "";
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-xs font-medium tracking-wider text-gold uppercase">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function EditForm({ id, form, templates }: { id: string; form: InviteForm; templates: string[] }) {
  const [state, save, saving] = useActionState<ActionState, FormData>(editAction.bind(null, id), {});

  function field(
    path: string,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> & { wide?: boolean } = {},
  ) {
    const { wide, ...rest } = props;
    const error = state.fields?.[path];
    return (
      <label className={`block text-sm text-ink-muted ${wide ? "sm:col-span-2" : ""}`}>
        {label}
        <input
          name={path}
          defaultValue={valueAt(form, path)}
          dir="auto"
          aria-invalid={Boolean(error)}
          className={`${input} ${error ? "border-red-500 focus:border-red-500 focus:ring-red-500/25" : ""}`}
          {...rest}
        />
        {error ? <span className="mt-1 block text-xs font-medium text-red-600">{error}</span> : null}
      </label>
    );
  }

  function select(path: string, label: string, options: [string, string][]) {
    return (
      <label className="block text-sm text-ink-muted">
        {label}
        <select name={path} defaultValue={valueAt(form, path)} className={input}>
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <form
      className="space-y-6"
      noValidate
      // onSubmit, not action: a form action resets the fields, which would
      // throw away the admin's edits when the server finds an error.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => save(data));
      }}
    >
      <Section title="Invitation">
        {select("template", "Template", templates.map((t) => [t, t]))}
        {select("lang", "Language", [["ar", "Arabic"], ["en", "English"]])}
        {select("occasion", "Occasion", [["wedding", "Wedding"], ["engagement", "Engagement"]])}
      </Section>

      <Section title="Couple & date">
        {field("couple.first", "Groom", { maxLength: 40 })}
        {field("couple.second", "Bride", { maxLength: 40 })}
        {field("date", "Date", { type: "date" })}
        {field("timeLabel", "Time wording", { maxLength: 80 })}
        {field("startTime", "Starts at", { type: "time" })}
        {field("endTime", "Ends at", { type: "time" })}
      </Section>

      <Section title="Venue">
        {field("venue.name", "Venue", { maxLength: 80 })}
        {field("venue.city", "City", { maxLength: 80 })}
        {field("venue.address", "Address", { maxLength: 160, wide: true })}
        {field("venue.mapUrl", "Map link", { type: "url", dir: "ltr", wide: true })}
        {field("dressCode", "Dress code", { maxLength: 80 })}
      </Section>

      <Section title="Wording">
        {field("intro", "Intro", { maxLength: 80, wide: true })}
        {field("tagline", "Tagline", { maxLength: 120, wide: true })}
        <label className="block text-sm text-ink-muted sm:col-span-2">
          Message
          <textarea name="message" defaultValue={form.message} maxLength={300} dir="auto" className={`${input} min-h-20`} />
          {state.fields?.message ? (
            <span className="mt-1 block text-xs font-medium text-red-600">{state.fields.message}</span>
          ) : null}
        </label>
      </Section>

      <Section title="RSVP & contact">
        {field("rsvp.whatsapp", "RSVP WhatsApp (digits, with country code)", { type: "tel", dir: "ltr" })}
        {field("rsvp.deadline", "RSVP deadline", { maxLength: 80 })}
        {field("contact.name", "Customer name", { maxLength: 80 })}
        {field("contact.email", "Customer email", { type: "email", dir: "ltr" })}
        {field("contact.phone", "Customer phone (digits, with country code)", { type: "tel", dir: "ltr" })}
        <label className="block text-sm text-ink-muted sm:col-span-2">
          Notes
          <textarea name="notes" defaultValue={form.notes} maxLength={1000} dir="auto" className={`${input} min-h-20`} />
        </label>
      </Section>

      <p className="text-xs text-ink-muted">Photos, music and the program stay as the customer sent them.</p>

      {state.error ? (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          <LuTriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {state.error}
        </p>
      ) : null}
      {state.notice ? (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          <LuCheck aria-hidden className="size-4 shrink-0" />
          {state.notice}
        </p>
      ) : null}

      <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-ink/10 bg-ivory/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <Link
          href={`/admin/requests/${id}`}
          className="inline-flex flex-1 items-center justify-center rounded-full border border-ink/15 bg-white px-5 py-3 text-sm text-ink transition hover:border-gold hover:shadow-sm"
        >
          Cancel
        </Link>
        <button
          disabled={saving}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-ink/85 hover:shadow-md active:translate-y-0 disabled:pointer-events-none disabled:opacity-60"
        >
          {saving ? <LuLoaderCircle aria-hidden className="size-4 animate-spin" /> : <LuCheck aria-hidden className="size-4" />}
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
