"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  checkPassword,
  endAdminSession,
  requireAdmin,
  startAdminSession,
} from "@/lib/admin-auth";
import { approveRequest, rejectRequest, SlugTakenError } from "@/lib/invites/requests";
import { slugSchema } from "@/lib/invites/schema";
import { sendInvitationApproved, sendRequestRejected } from "@/lib/mail";
import { underLimit } from "@/lib/ratelimit";

export type ActionState = { error?: string; notice?: string };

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
    approved = await approveRequest(id, slug.data, formData.get("hideBranding") === "on");
  } catch (error) {
    if (error instanceof SlugTakenError) return { error: error.message };
    return { error: error instanceof Error ? error.message : "Approve failed" };
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/requests/${id}`);
  try {
    await sendInvitationApproved(approved);
    return { notice: `Live at /custom-templates/${approved.slug}. Email sent.` };
  } catch (error) {
    console.error("Approval email failed", error);
    return { notice: `Live at /custom-templates/${approved.slug}, but the email failed. Send the link yourself.` };
  }
}

export async function rejectAction(
  id: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 1000);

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
