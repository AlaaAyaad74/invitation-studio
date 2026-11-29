"use client";

import { useActionState } from "react";
import { approveAction, rejectAction, type ActionState } from "../../../actions";

const input =
  "mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-ink outline-none focus:border-gold";

function Message({ state }: { state: ActionState }) {
  if (state.error) return <p className="text-sm text-rose">{state.error}</p>;
  if (state.notice) return <p className="text-sm text-sage-deep">{state.notice}</p>;
  return null;
}

export default function ReviewForms({
  id,
  suggestedSlug,
  canApprove,
  canReject,
}: {
  id: string;
  suggestedSlug: string;
  canApprove: boolean;
  canReject: boolean;
}) {
  const [approveState, approve, approving] = useActionState<ActionState, FormData>(
    approveAction.bind(null, id),
    {},
  );
  const [rejectState, reject, rejecting] = useActionState<ActionState, FormData>(
    rejectAction.bind(null, id),
    {},
  );

  return (
    <div className="space-y-5">
      {canApprove ? (
        <form action={approve} className="space-y-3 rounded-2xl border border-ink/10 bg-white p-5">
          <h2 className="font-display text-xl">Approve &amp; publish</h2>
          <label className="block text-sm text-ink-muted">
            Link: /custom-templates/
            <input name="slug" defaultValue={suggestedSlug} required className={input} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="hideBranding" /> Hide &quot;Made with Invitation Studio&quot; (paid)
          </label>
          <Message state={approveState} />
          <button
            disabled={approving}
            className="w-full rounded-full bg-ink px-5 py-2.5 text-white disabled:opacity-60"
          >
            {approving ? "Publishing…" : "Approve and email link"}
          </button>
        </form>
      ) : (
        <Message state={approveState} />
      )}

      {canReject ? (
        <form action={reject} className="space-y-3 rounded-2xl border border-ink/10 bg-white p-5">
          <h2 className="font-display text-xl">Reject</h2>
          <label className="block text-sm text-ink-muted">
            Reason (sent to the customer)
            <textarea name="reason" maxLength={1000} className={`${input} min-h-20`} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="notify" defaultChecked /> Email the customer
          </label>
          <Message state={rejectState} />
          <button
            disabled={rejecting}
            className="w-full rounded-full border border-rose px-5 py-2.5 text-rose disabled:opacity-60"
            onClick={(event) => {
              if (!confirm("Reject this request? A live invitation goes offline.")) event.preventDefault();
            }}
          >
            {rejecting ? "Rejecting…" : "Reject"}
          </button>
        </form>
      ) : (
        <Message state={rejectState} />
      )}
    </div>
  );
}
