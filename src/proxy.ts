import { NextResponse, type NextRequest } from "next/server";
import { getCouple, isExpired } from "@/data/custom-couples/couples";
import { getInviteBySlug } from "@/lib/invites/requests";

/**
 * Couple pages are prerendered, so the expiry check must run per request:
 * once a couple's event day is over, serve the 404 page (which sends the
 * guest home) without a redeploy.
 */
export async function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2] ?? "";
  // Files such as /custom-templates/floral-tile.webp are not couples.
  if (slug.includes(".")) return NextResponse.next();

  const couple = getCouple(slug);
  // Hand-made couples live in code; any other slug may be an invitation
  // approved in /admin (stored in Redis).
  const missing = couple ? isExpired(couple) : !(await getInviteBySlug(slug).catch(() => null));
  if (missing) {
    // Unknown or expired: the page calls notFound() and shows the 404 page.
    // The status is set here because loading.tsx streams before notFound().
    return NextResponse.rewrite(
      new URL("/custom-templates/__expired", request.url),
      { status: 404 },
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/custom-templates/:slug",
};
