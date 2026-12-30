"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  checkPassword,
  endAdminSession,
  requireAdmin,
  startAdminSession,
} from "@/lib/admin-auth";
import { approveRequest, getRequest, rejectRequest, SlugTakenError, updateRequestForm } from "@/lib/invites/requests";
import { inviteFormSchema, slugSchema } from "@/lib/invites/schema";
import { sendInvitationApproved, sendRequestRejected } from "@/lib/mail";
import { MIN_REJECT_REASON } from "@/lib/admin-rules";
import { underLimit } from "@/lib/ratelimit";
import { getSiteUrl } from "@/lib/site";

export type ActionState = {
  error?: string;
  /** Per-field errors, keyed by dotted path (e.g. "couple.first"). */
  fields?: Record<string, string>;
  notice?: string;
  /** Set when an invitation goes live: its full link and whether the email went out. */
  published?: { url: string; emailed: boolean; emailError?: string };
};

export async function loginAction(_: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await underLimit("login"))) return { error: "Too many attempts. Wait 15 minutes." };
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) return { error: "Wrong password." };
  await startAdminSession();
  redirect("/admin");
}

export async function logoutAction() {
  await endAdminSession();
  redirect("/admin/login");
}

export async function approveAction(
  id: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const slug = slugSchema.safeParse(formData.get("slug"));
  if (!slug.success) return { error: slug.error.issues[0]?.message ?? "Invalid link" };

  let approved;
  try {
    approved = await approveRequest(id, slug.data);
  } catch (error) {
    if (error instanceof SlugTakenError) return { error: error.message };
    return { error: error instanceof Error ? error.message : "Approve failed" };
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/requests/${id}`);
  const url = `${getSiteUrl()}/custom-templates/${encodeURIComponent(approved.slug ?? slug.data)}`;
  try {
    await sendInvitationApproved(approved);
    return { notice: `Live at ${url}. Email sent.`, published: { url, emailed: true } };
  } catch (error) {
    console.error("Approval email failed", error);
    const reason = error instanceof Error ? error.message : String(error);
    return {
      notice: `Live at ${url}, but the email failed. Send the link yourself.`,
      published: { url, emailed: false, emailError: reason },
    };
  }
}

export async function rejectAction(
  id: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 1000);
  if (reason.length <= MIN_REJECT_REASON) {
    return { error: `Write a reason of at least ${MIN_REJECT_REASON + 1} characters.` };
  }

  let rejected;
  try {
    rejected = await rejectRequest(id, reason);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Reject failed" };
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/requests/${id}`);
  if (formData.get("notify") !== "on") return { notice: "Rejected. No email sent." };
  try {
    await sendRequestRejected(rejected);
    return { notice: "Rejected. Email sent." };
  } catch (error) {
    console.error("Rejection email failed", error);
    return { notice: "Rejected, but the email failed." };
  }
}

/** Text fields the edit page sends, by dotted path into the invitation form. */
const EDIT_FIELDS = [
  "template", "lang", "occasion",
  "couple.first", "couple.second",
  "date", "startTime", "endTime", "timeLabel",
  "venue.name", "venue.city", "venue.address", "venue.mapUrl", "dressCode",
  "intro", "tagline", "message",
  "rsvp.whatsapp", "rsvp.deadline",
  "contact.name", "contact.email", "contact.phone", "notes",
] as const;

const EDIT_MESSAGES: Record<string, string> = {
  datePast: "Pick today or a future date.",
  dateFar: "Pick a date within 3 years.",
};

export async function editAction(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const request = await getRequest(id);
  if (!request) return { error: "Request not found." };

  // Start from the saved form so photos, music and program stay as they are.
  const next = structuredClone(request.form) as unknown as Record<string, Record<string, unknown> | unknown>;
  for (const path of EDIT_FIELDS) {
    const value = String(formData.get(path) ?? "");
    const keys = path.split(".");
    let node = next as Record<string, unknown>;
    for (const key of keys.slice(0, -1)) node = node[key] as Record<string, unknown>;
    node[keys[keys.length - 1]] = value;
  }

  const parsed = inviteFormSchema.safeParse(next);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fields[issue.path.join(".")] ??= EDIT_MESSAGES[issue.message] ?? issue.message;
    }
    return { error: "Check the highlighted fields.", fields };
  }

  try {
    await updateRequestForm(id, parsed.data);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Save failed" };
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/requests/${id}`);
  if (request.slug) revalidatePath(`/custom-templates/${request.slug}`);
  return { notice: request.status === "approved" ? "Saved. The live invitation is updated." : "Saved." };
}
