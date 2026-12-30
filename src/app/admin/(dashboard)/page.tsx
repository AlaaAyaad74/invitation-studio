import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import {
  countRequests,
  listRequests,
  REQUEST_STATUSES,
  type RequestStatus,
} from "@/lib/invites/requests";
import { redisConfigured } from "@/lib/redis";
import { coupleTitle } from "@/lib/invites/schema";
import RowActions from "./RowActions";
import { StatusBadge } from "./status";

type PageProps = { searchParams: Promise<{ status?: string }> };

const LABELS: Record<RequestStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

function formatDate(ms: number) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(ms);
}

export default async function AdminRequestsPage({ searchParams }: PageProps) {
  await requireAdmin();
  if (!redisConfigured()) {
    return <p className="text-rose">Redis is not configured (KV_REST_API_URL / KV_REST_API_TOKEN).</p>;
  }

  const raw = (await searchParams).status;
  const status: RequestStatus = REQUEST_STATUSES.includes(raw as RequestStatus)
    ? (raw as RequestStatus)
    : "pending";
  const [counts, rows] = await Promise.all([countRequests(), listRequests(status)]);

  return (
    <>
      <nav className="mb-5 flex gap-2">
        {REQUEST_STATUSES.map((key) => (
          <Link
            key={key}
            href={`/admin?status=${key}`}
            className={`rounded-full border px-4 py-1.5 text-sm ${
              key === status ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-gold"
            }`}
          >
            {LABELS[key]} <span className="opacity-70">{counts[key]}</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-ink/15 p-10 text-center text-ink-muted">
          No {LABELS[status].toLowerCase()} requests.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs tracking-wider text-ink-muted uppercase">
              <tr>
                <th className="px-4 py-3">Received</th>
                <th className="px-4 py-3">Couple</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Template</th>
                <th className="px-4 py-3">Event date</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-ink/5 last:border-0 hover:bg-ivory/60">
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(row.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span dir="auto">{coupleTitle(row.form.couple)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3">
                    {row.form.template}
                    <span className="block text-xs text-ink-muted">
                      {row.form.lang} · {row.form.occasion}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{row.form.date}</td>
                  <td className="px-4 py-3">
                    {row.form.contact.name}
                    <span className="block text-xs text-ink-muted">{row.form.contact.email}</span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <RowActions id={row.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
