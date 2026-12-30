import "server-only";
import type { InviteRequest } from "@/lib/invites/requests";
import { sendMail } from "@/lib/mail";
import { redis } from "@/lib/redis";
import { reportEmail } from "@/lib/visits";

/**
 * Everything needed to rebuild the invitation data: every request (form,
 * status, payment, slug) and the slug -> request id map. Drafts, rate-limit
 * counters and visit stats are left out: they expire or can be lost safely.
 * Photos, music and receipts stay in Cloudinary; the requests hold their links.
 */
export async function exportInviteData() {
  const db = redis();
  if (!db) throw new Error("Redis is not configured");

  const scanAll = async (match: string) => {
    const keys: string[] = [];
    let cursor = "0";
    do {
      const [next, batch] = await db.scan(cursor, { match, count: 500 });
      keys.push(...batch);
      cursor = String(next);
    } while (cursor !== "0");
    return keys;
  };

  const requestKeys = await scanAll("invite:req:*");
  const requests = requestKeys.length
    ? (await db.mget<(InviteRequest | null)[]>(...requestKeys)).filter((row): row is InviteRequest => row !== null)
    : [];
  requests.sort((a, b) => a.createdAt - b.createdAt);

  const slugKeys = await scanAll("invite:slug:*");
  const slugIds = slugKeys.length ? await db.mget<(string | null)[]>(...slugKeys) : [];
  const slugs = Object.fromEntries(slugKeys.map((key, i) => [key.slice("invite:slug:".length), slugIds[i]]));

  return { exportedAt: new Date().toISOString(), count: requests.length, requests, slugs };
}

/** Emails today's backup to REPORT_EMAIL as a JSON attachment. */
export async function emailInviteBackup() {
  const data = await exportInviteData();
  const date = data.exportedAt.slice(0, 10);
  const counts = data.requests.reduce<Record<string, number>>((acc, r) => {
    acc[r.status] = (acc[r.status] ?? 0) + 1;
    return acc;
  }, {});
  const summary = `${data.count} requests (${Object.entries(counts).map(([s, n]) => `${n} ${s}`).join(", ") || "none"})`;

  await sendMail({
    to: reportEmail(),
    subject: `Invitation backup ${date}: ${summary}`,
    text: `Daily backup of the invitation requests.\n${summary}\n\nThe attached JSON holds every request and the slug map.`,
    html: `<p>Daily backup of the invitation requests.</p><p>${summary}</p><p>The attached JSON holds every request and the slug map.</p>`,
    attachments: [
      { filename: `invitation-backup-${date}.json`, content: Buffer.from(JSON.stringify(data, null, 2)).toString("base64") },
    ],
  });
  return { date, count: data.count };
}
