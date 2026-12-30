"use server";

import type { z } from "zod";
import { inviteFormSchema, wrongLangPaths, type InviteForm } from "@/lib/invites/schema";
import {
  createRequest,
  deleteDraft,
  getDraft,
  PAYMENT_METHODS,
  saveDraft,
  type PaymentMethod,
} from "@/lib/invites/requests";
import { notifyAdminNewRequest, sendRequestReceived } from "@/lib/mail";
import { isOurUpload } from "@/lib/cloudinary";
import { underLimit } from "@/lib/ratelimit";

type Failure = { ok: false; error: string; fields?: Record<string, string> };
export type PreviewResult = { ok: true; draftId: string } | Failure;

/** Value at an issue's path in the raw input, to tell "empty" from "wrong". */
function valueAt(input: unknown, path: PropertyKey[]): unknown {
  let node = input;
  for (const key of path) node = (node as Record<PropertyKey, unknown> | null | undefined)?.[key];
  return node;
}

/**
 * A language-free error code the form translates:
 * required | tooLong:<n> | tooShort:<n> | invalid | datePast | dateFar.
 * validate() adds wrongLang:<invitation language>.
 */
function issueCode(input: unknown, issue: z.core.$ZodIssue): string {
  const value = valueAt(input, issue.path);
  if (value === undefined || value === null || (typeof value === "string" && !value.trim())) return "required";
  if (issue.code === "too_big") return `tooLong:${issue.maximum}`;
  if (issue.code === "too_small") return `tooShort:${issue.minimum}`;
  if (issue.code === "custom" && (issue.message === "datePast" || issue.message === "dateFar")) return issue.message;
  return "invalid";
}

function validate(input: unknown, checkLang = false): { ok: true; form: InviteForm } | Failure {
  const parsed = inviteFormSchema.safeParse(input);
  const wrongLang = checkLang ? wrongLangPaths(input) : [];
  if (!parsed.success || wrongLang.length) {
    const fields: Record<string, string> = {};
    for (const key of wrongLang) fields[key] = `wrongLang:${valueAt(input, ["lang"])}`;
    for (const issue of parsed.error?.issues ?? []) {
      const key = issue.path.join(".");
      // The RSVP number copies contact.phone, which already reports the error.
      if (key === "rsvp.whatsapp") continue;
      fields[key] ??= issueCode(input, issue);
    }
    return { ok: false, error: "Please check the highlighted fields.", fields };
  }
  const form = parsed.data;
  const files = [...form.gallery, ...(form.music ? [form.music] : [])];
  if (!files.every((file) => isOurUpload(file))) {
    return { ok: false, error: "Please upload photos and music with the form." };
  }
  return { ok: true, form };
}

/** The form asks for one number: guest RSVPs go to the customer's phone. */
function withRsvpNumber(input: unknown): unknown {
  if (!input || typeof input !== "object") return input;
  const rsvp = valueAt(input, ["rsvp"]);
  return {
    ...input,
    rsvp: { ...(rsvp && typeof rsvp === "object" ? rsvp : {}), whatsapp: valueAt(input, ["contact", "phone"]) },
  };
}

/** Saves the unsent form for an hour and returns its preview id. */
export async function previewInvite(input: unknown): Promise<PreviewResult> {
  // Language is checked here only, so a draft already being paid for still goes through.
  const result = validate(withRsvpNumber(input), true);
  if (!result.ok) return result;
  if (!(await underLimit("preview"))) {
    return { ok: false, error: "Too many previews. Please try again later." };
  }
  try {
    return { ok: true, draftId: await saveDraft(result.form) };
  } catch (error) {
    console.error("saveDraft failed", error);
    return { ok: false, error: "We couldn't build the preview. Please try again." };
  }
}

export type PayError = "expired" | "method" | "receipt" | "limit" | "save";
export type PayResult = { ok: true; id: string } | { ok: false; error: PayError };

/**
 * Sends the previewed draft for review, with how the customer paid and a
 * screenshot of the transfer. Every request goes through this step.
 */
export async function submitPaidRequest(input: {
  draftId: unknown;
  method: unknown;
  receipt: unknown;
}): Promise<PayResult> {
  const { draftId, method, receipt } = input ?? {};
  if (!PAYMENT_METHODS.includes(method as PaymentMethod)) return { ok: false, error: "method" };
  if (typeof receipt !== "string" || !isOurUpload(receipt, "receipt")) return { ok: false, error: "receipt" };
  if (typeof draftId !== "string") return { ok: false, error: "expired" };

  // The draft was checked when it was saved; check again in case the rules changed.
  const draft = await getDraft(draftId).catch(() => null);
  const result = draft ? validate(draft) : null;
  if (!result?.ok) return { ok: false, error: "expired" };

  if (!(await underLimit("submit"))) return { ok: false, error: "limit" };

  let request;
  try {
    request = await createRequest(result.form, { method: method as PaymentMethod, receipt });
  } catch (error) {
    console.error("createRequest failed", error);
    return { ok: false, error: "save" };
  }
  await deleteDraft(draftId).catch((error) => console.error("deleteDraft failed", error));

  // The request is saved; a mail failure must not lose it.
  const mails = await Promise.allSettled([
    notifyAdminNewRequest(request),
    sendRequestReceived(request),
  ]);
  for (const mail of mails) {
    if (mail.status === "rejected") console.error("Request mail failed", mail.reason);
  }

  return { ok: true, id: request.id };
}
