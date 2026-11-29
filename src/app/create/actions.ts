"use server";

import { inviteFormSchema, type InviteForm } from "@/lib/invites/schema";
import { createRequest, saveDraft } from "@/lib/invites/requests";
import { notifyAdminNewRequest, sendRequestReceived } from "@/lib/mail";
import { underLimit } from "@/lib/ratelimit";

type Failure = { ok: false; error: string; fields?: Record<string, string> };
export type SubmitResult = { ok: true; id: string } | Failure;
export type PreviewResult = { ok: true; draftId: string } | Failure;

/** Only files our own upload route put in Vercel Blob. */
function isOurUpload(url: string) {
  try {
    const { hostname, pathname } = new URL(url);
    return hostname.endsWith(".public.blob.vercel-storage.com") && pathname.startsWith("/requests/");
  } catch {
    return false;
  }
}

function validate(input: unknown): { ok: true; form: InviteForm } | Failure {
  const parsed = inviteFormSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".");
      fields[key] ??= issue.message;
    }
    return { ok: false, error: "Please check the highlighted fields.", fields };
  }
  const form = parsed.data;
  const files = [...form.gallery, ...(form.music ? [form.music] : [])];
  if (!files.every(isOurUpload)) {
    return { ok: false, error: "Please upload photos and music with the form." };
  }
  return { ok: true, form };
}

/** Saves the unsent form for an hour and returns its preview id. */
export async function previewInvite(input: unknown): Promise<PreviewResult> {
  const result = validate(input);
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

export async function submitInviteRequest(input: unknown): Promise<SubmitResult> {
  const result = validate(input);
  if (!result.ok) return result;
  const form = result.form;

  if (!(await underLimit("submit"))) {
    return { ok: false, error: "Too many requests. Please try again in an hour." };
  }

  let request;
  try {
    request = await createRequest(form);
  } catch (error) {
    console.error("createRequest failed", error);
    return { ok: false, error: "We couldn't save your request. Please try again." };
  }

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
