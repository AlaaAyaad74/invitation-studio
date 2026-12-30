import type { RequestStatus } from "@/lib/invites/requests";

const STATUS_STYLE: Record<RequestStatus, string> = {
  pending: "bg-amber-100 text-amber-800 ring-amber-200",
  approved: "bg-green-100 text-green-800 ring-green-200",
  rejected: "bg-red-100 text-red-800 ring-red-200",
};

const DOT: Record<RequestStatus, string> = {
  pending: "bg-amber-500",
  approved: "bg-green-600",
  rejected: "bg-red-600",
};

/** Colored status pill, shared by the request list and the request page. */
export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ${STATUS_STYLE[status]}`}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${DOT[status]}`} />
      {status}
    </span>
  );
}
