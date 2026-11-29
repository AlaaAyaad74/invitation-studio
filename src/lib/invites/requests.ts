import "server-only";
import { getCouple as getStaticCouple } from "@/data/custom-couples/couples";
import { redis } from "@/lib/redis";
import { buildInvitation, type BuiltInvitation } from "./build";
import type { InviteForm } from "./schema";

export const REQUEST_STATUSES = ["pending", "approved", "rejected"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export type InviteRequest = {
  id: string;
  status: RequestStatus;
  form: InviteForm;
  createdAt: number;
  reviewedAt?: number;
  /** Set on approval: the page lives at /custom-templates/<slug>. */
  slug?: string;
  rejectReason?: string;
  /** Paid option, set by the admin on approval. */
  hideBranding?: boolean;
};

const requestKey = (id: string) => `invite:req:${id}`;
const statusKey = (status: RequestStatus) => `invite:by-status:${status}`;
const slugKey = (slug: string) => `invite:slug:${slug}`;
const draftKey = (id: string) => `invite:draft:${id}`;

/** Unsent form kept for an hour so the customer can preview it. */
export async function saveDraft(form: InviteForm) {
  const id = crypto.randomUUID();
  await client().set(draftKey(id), form, { ex: 60 * 60 });
  return id;
}

export async function getDraft(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = redis();
  return db ? db.get<InviteForm>(draftKey(id)) : null;
}

function client() {
  const db = redis();
  if (!db) throw new Error("Redis is not configured (KV_REST_API_URL / KV_REST_API_TOKEN)");
  return db;
}

export async function createRequest(form: InviteForm) {
  const db = client();
  const request: InviteRequest = {
    id: crypto.randomUUID(),
    status: "pending",
    form,
    createdAt: Date.now(),
  };
  await db
    .multi()
    .set(requestKey(request.id), request)
    .zadd(statusKey("pending"), { score: request.createdAt, member: request.id })
    .exec();
  return request;
}

export async function getRequest(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  return client().get<InviteRequest>(requestKey(id));
}

export async function listRequests(status: RequestStatus, limit = 100) {
  const db = client();
  const ids = await db.zrange<string[]>(statusKey(status), 0, limit - 1, { rev: true });
  if (ids.length === 0) return [];
  const rows = await db.mget<(InviteRequest | null)[]>(...ids.map(requestKey));
  return rows.filter((row): row is InviteRequest => row !== null);
}

export async function countRequests() {
  const db = client();
  const counts = await Promise.all(REQUEST_STATUSES.map((status) => db.zcard(statusKey(status))));
  return Object.fromEntries(
    REQUEST_STATUSES.map((status, index) => [status, counts[index]]),
  ) as Record<RequestStatus, number>;
}

async function moveStatus(request: InviteRequest, previous: RequestStatus) {
  await client()
    .multi()
    .set(requestKey(request.id), request)
    .zrem(statusKey(previous), request.id)
    .zadd(statusKey(request.status), { score: request.createdAt, member: request.id })
    .exec();
}

export class SlugTakenError extends Error {
  constructor(slug: string) {
    super(`The link "${slug}" is already used by another invitation`);
  }
}

export async function approveRequest(id: string, slug: string, hideBranding: boolean) {
  const request = await getRequest(id);
  if (!request) throw new Error("Request not found");
  if (request.status === "approved") throw new Error("Already approved");
  if (getStaticCouple(slug)) throw new SlugTakenError(slug);

  // Claim the slug atomically; only one invitation may own it.
  const claimed = await client().set(slugKey(slug), id, { nx: true });
  if (claimed !== "OK") throw new SlugTakenError(slug);

  const previous = request.status;
  const approved: InviteRequest = {
    ...request,
    status: "approved",
    slug,
    hideBranding,
    rejectReason: undefined,
    reviewedAt: Date.now(),
  };
  await moveStatus(approved, previous);
  return approved;
}

export async function rejectRequest(id: string, reason: string) {
  const request = await getRequest(id);
  if (!request) throw new Error("Request not found");
  const previous = request.status;
  if (request.slug) await client().del(slugKey(request.slug));
  const rejected: InviteRequest = {
    ...request,
    status: "rejected",
    slug: undefined,
    rejectReason: reason,
    reviewedAt: Date.now(),
  };
  await moveStatus(rejected, previous);
  return rejected;
}

/** Calendar id for a live invitation: /calendar/invite-<slug>. */
export function inviteCalendarId(slug: string) {
  return `invite-${slug}`;
}

export function buildFromRequest(request: InviteRequest): BuiltInvitation {
  return buildInvitation(request.form, inviteCalendarId(request.slug ?? request.id));
}

/** The approved invitation that owns this slug, if any. */
export async function getInviteBySlug(rawSlug: string) {
  const db = redis();
  if (!db) return null;
  let slug: string;
  try {
    slug = decodeURIComponent(rawSlug).toLowerCase();
  } catch {
    return null;
  }
  const id = await db.get<string>(slugKey(slug));
  if (!id) return null;
  const request = await db.get<InviteRequest>(requestKey(id));
  return request?.status === "approved" ? request : null;
}
