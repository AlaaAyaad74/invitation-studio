import Link from "next/link";
import { notFound } from "next/navigation";
import { LuArrowLeft } from "react-icons/lu";
import { requireAdmin } from "@/lib/admin-auth";
import { getRequest } from "@/lib/invites/requests";
import { coupleTitle, INVITE_TEMPLATES } from "@/lib/invites/schema";
import { StatusBadge } from "../../../status";
import EditForm from "./EditForm";

type PageProps = { params: Promise<{ id: string }> };

/** /admin/requests/<id>/edit: fix typos and details in a request. */
export default async function EditRequestPage({ params }: PageProps) {
  await requireAdmin();
  const { id } = await params;
  const request = await getRequest(id);
  if (!request) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href={`/admin/requests/${id}`}
          className="group inline-flex items-center gap-1.5 text-sm text-ink-muted transition hover:text-ink"
        >
          <LuArrowLeft aria-hidden className="size-4 transition group-hover:-translate-x-0.5" />
          Back to request
        </Link>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl">
          Edit <span dir="auto">{coupleTitle(request.form.couple)}</span>
        </h1>
        <div className="mt-2 flex items-center gap-2 text-sm text-ink-muted">
          <StatusBadge status={request.status} />
          {request.status === "approved" ? <span>Changes go live as soon as you save.</span> : null}
        </div>
      </div>
      <EditForm id={id} form={request.form} templates={[...INVITE_TEMPLATES]} />
    </div>
  );
}
