import { NextResponse } from "next/server";
import { emailInviteBackup } from "@/lib/backup";
import { sendDailyVisitReport } from "@/lib/visit-report";
import { previousDateKey, visitsConfigured } from "@/lib/visits";

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!visitsConfigured()) {
    return NextResponse.json(
      { error: "Visit storage is not configured" },
      { status: 503 },
    );
  }

  // Two daily jobs on one cron (the Hobby plan limits cron jobs); one failing
  // must not stop the other.
  const [report, backup] = await Promise.allSettled([
    sendDailyVisitReport(previousDateKey()),
    emailInviteBackup(),
  ]);
  if (report.status === "rejected") console.error("Daily visit report failed", report.reason);
  if (backup.status === "rejected") console.error("Daily invitation backup failed", backup.reason);

  return NextResponse.json(
    {
      ok: report.status === "fulfilled" && backup.status === "fulfilled",
      report: report.status === "fulfilled" ? report.value : String(report.reason),
      backup: backup.status === "fulfilled" ? backup.value : String(backup.reason),
    },
    { status: report.status === "fulfilled" && backup.status === "fulfilled" ? 200 : 500 },
  );
}
