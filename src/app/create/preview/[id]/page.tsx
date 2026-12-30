import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import InvitationView from "@/components/templates/InvitationView";
import { buildInvitation } from "@/lib/invites/build";
import { getDraft } from "@/lib/invites/requests";

type PageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

/**
 * A customer's unsent form, shown only inside the /create preview frame.
 * Opened directly (a shared link, a new tab) it shows a notice instead, so a
 * preview can't stand in for a real invitation. next.config.ts limits
 * framing to this site.
 */
export default async function DraftPreviewPage({ params }: PageProps) {
  const inFrame = (await headers()).get("sec-fetch-dest") === "iframe";
  if (!inFrame) return <PreviewOnly />;

  const { id } = await params;
  const form = await getDraft(id);
  if (!form) notFound();

  return (
    <>
      <InvitationView
        built={buildInvitation(form, "preview")}
        guest={{ campaign: "preview" }}
      />
      {/* Watermark off for now; uncomment to show the logo over the preview. */}
      {/* <Watermark /> */}
    </>
  );
}

/**
 * Our logo tiled across the whole preview, above every layer. It ignores
 * clicks and touches, so the customer can still try everything.
 */
function Watermark() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[2147483647] overflow-hidden select-none">
      <div
        className="absolute -inset-1/2 -rotate-[24deg] opacity-[0.14]"
        style={{
          backgroundImage: "url(/logo.webp)",
          backgroundSize: "110px auto",
          backgroundRepeat: "space",
        }}
      />
    </div>
  );
}

function PreviewOnly() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-ivory px-6 text-center">
      <div className="max-w-md space-y-3">
        <p dir="rtl" className="text-lg text-ink">
          المعاينة دي بتتفتح من صفحة إنشاء الدعوة بس.
        </p>
        <p className="text-sm text-ink-muted">This preview can only be opened from the invitation form.</p>
        <Link href="/" className="inline-block pt-2 text-sm text-ink underline">
          الرئيسية · Home
        </Link>
      </div>
    </main>
  );
}
