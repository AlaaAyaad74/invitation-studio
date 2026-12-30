import "server-only";
import { Resend } from "resend";
import type { InviteRequest } from "@/lib/invites/requests";
import { coupleTitle } from "@/lib/invites/schema";
import { getSiteUrl, siteConfig } from "@/lib/site";
import { mailConfigured, reportEmail } from "@/lib/visits";

export function mailFrom() {
  return process.env.REPORT_FROM_EMAIL ?? "Invitation Studio <beth.t@example.com>";
}

type Mail = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  /** Base64 file contents. */
  attachments?: { filename: string; content: string }[];
};

export async function sendMail(mail: Mail) {
  if (!mailConfigured()) throw new Error("RESEND_API_KEY is not set");
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({ from: mailFrom(), ...mail });
  if (error) throw new Error(error.message);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Same card look as the daily visits report. */
function card({
  lang,
  kicker,
  title,
  lines,
  button,
}: {
  lang: "ar" | "en";
  kicker: string;
  title: string;
  lines: string[];
  button?: { href: string; label: string };
}) {
  const dir = lang === "ar" ? "rtl" : "ltr";
  const body = lines
    .map((line) => `<p style="margin:0 0 12px;color:#4a433d;line-height:1.6">${escapeHtml(line)}</p>`)
    .join("");
  const cta = button
    ? `<p style="margin:24px 0 8px"><a href="${escapeHtml(button.href)}" style="display:inline-block;background:#2a2623;color:#fffcf8;padding:12px 22px;text-decoration:none;border-radius:999px">${escapeHtml(button.label)}</a></p>
<p style="margin:0;color:#8a817a;font-size:12px;word-break:break-all" dir="ltr">${escapeHtml(button.href)}</p>`
    : "";
  return `<div dir="${dir}" style="font-family:Georgia,'Segoe UI',Tahoma,serif;background:#f7f3ee;color:#2a2623;padding:32px">
  <div style="max-width:520px;margin:0 auto;background:#fffcf8;padding:28px 24px;border:1px solid #efe8df">
    <p style="margin:0 0 8px;letter-spacing:.18em;text-transform:uppercase;font-size:12px;color:#b76e79">${escapeHtml(kicker)}</p>
    <h1 style="margin:0 0 20px;font-size:26px;font-weight:500">${escapeHtml(title)}</h1>
    ${body}${cta}
  </div>
</div>`;
}

function names(request: InviteRequest) {
  const { first, second } = request.form.couple;
  return request.form.lang === "ar" ? `${first} و${second}` : `${first} & ${second}`;
}

export function invitationUrl(slug: string) {
  return `${getSiteUrl()}/custom-templates/${encodeURIComponent(slug)}`;
}

/** To the owner: a new request is waiting in the dashboard. */
export async function notifyAdminNewRequest(request: InviteRequest) {
  const { form } = request;
  const link = `${getSiteUrl()}/admin/requests/${request.id}`;
  const lines = [
    `Couple: ${coupleTitle(form.couple)} (groom: ${form.couple.first}, bride: ${form.couple.second})`,
    `Template: ${form.template} (${form.lang}, ${form.occasion})`,
    `Date: ${form.date} ${form.startTime}`,
    `Contact: ${form.contact.name}, ${form.contact.email}, +${form.contact.phone}`,
    ...(request.payment
      ? [`Payment: ${request.payment.method === "instapay" ? "InstaPay" : "Vodafone Cash"}, receipt: ${request.payment.receipt}`]
      : []),
    ...(form.notes ? [`Notes: ${form.notes}`] : []),
  ];
  await sendMail({
    to: reportEmail(),
    replyTo: form.contact.email,
    subject: `New invitation request: ${coupleTitle(form.couple)}`,
    text: [...lines, "", `Review: ${link}`].join("\n"),
    html: card({
      lang: "en",
      kicker: "New request",
      title: siteConfig.name,
      lines,
      button: { href: link, label: "Review request" },
    }),
  });
}

/** To the customer: we got it. */
export async function sendRequestReceived(request: InviteRequest) {
  const ar = request.form.lang === "ar";
  const title = ar ? "وصلنا طلبك" : "We received your request";
  const lines = ar
    ? [
        `أهلًا ${request.form.contact.name}،`,
        `استلمنا بيانات دعوة ${names(request)} وإيصال الدفع. هنراجعهم ونبعتلك لينك الدعوة على الواتساب والإيميل ده أول ما تجهز.`,
      ]
    : [
        `Hello ${request.form.contact.name},`,
        `We received the details and payment receipt for ${names(request)}'s invitation. We'll review them and send you the invitation link on WhatsApp and to this email as soon as it's ready.`,
      ];
  await sendMail({
    to: request.form.contact.email,
    subject: ar ? `${siteConfig.name}: وصلنا طلبك` : `${siteConfig.name}: request received`,
    text: [title, "", ...lines].join("\n"),
    html: card({ lang: request.form.lang, kicker: siteConfig.name, title, lines }),
  });
}

/** To the customer: the invitation is live. */
export async function sendInvitationApproved(request: InviteRequest) {
  if (!request.slug) throw new Error("Approved request has no slug");
  const ar = request.form.lang === "ar";
  const url = invitationUrl(request.slug);
  const title = ar ? "دعوتك جاهزة!" : "Your invitation is live!";
  const lines = ar
    ? [
        `ألف مبروك ${names(request)}!`,
        "دعوتكم جاهزة. ابعتوا اللينك ده لأهلكم وأصحابكم على واتساب أو أي مكان.",
      ]
    : [
        `Congratulations, ${names(request)}!`,
        "Your invitation is ready. Share this link with your family and friends.",
      ];
  await sendMail({
    to: request.form.contact.email,
    subject: ar ? `دعوة ${names(request)} جاهزة` : `${names(request)}: your invitation is live`,
    text: [title, "", ...lines, "", url].join("\n"),
    html: card({
      lang: request.form.lang,
      kicker: siteConfig.name,
      title,
      lines,
      button: { href: url, label: ar ? "افتح الدعوة" : "Open invitation" },
    }),
  });
}

/** To the customer: not approved, with the reason. */
export async function sendRequestRejected(request: InviteRequest) {
  const ar = request.form.lang === "ar";
  const title = ar ? "محتاجين نعدّل حاجة في طلبك" : "Your request needs changes";
  const reason = request.rejectReason?.trim();
  const lines = ar
    ? [
        `أهلًا ${request.form.contact.name}،`,
        `للأسف مقدرناش ننشر دعوة ${names(request)} بالشكل الحالي.`,
        ...(reason ? [`السبب: ${reason}`] : []),
        "ممكن ترد على الإيميل ده أو تبعت طلب جديد.",
      ]
    : [
        `Hello ${request.form.contact.name},`,
        `We couldn't publish ${names(request)}'s invitation as submitted.`,
        ...(reason ? [`Reason: ${reason}`] : []),
        "Reply to this email or send a new request.",
      ];
  await sendMail({
    to: request.form.contact.email,
    replyTo: reportEmail(),
    subject: ar ? `${siteConfig.name}: بخصوص طلبك` : `${siteConfig.name}: about your request`,
    text: [title, "", ...lines].join("\n"),
    html: card({ lang: request.form.lang, kicker: siteConfig.name, title, lines }),
  });
}
