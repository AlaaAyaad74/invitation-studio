import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LuExternalLink, LuLogOut } from "react-icons/lu";
import { requireAdmin } from "@/lib/admin-auth";
import { countRequests } from "@/lib/invites/requests";
import { logoutAction } from "../actions";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  // Header badge; a Redis hiccup must not take the dashboard down.
  const pending = await countRequests()
    .then((counts) => counts.pending)
    .catch(() => 0);

  return (
    <div dir="ltr" lang="en" className="min-h-svh bg-ivory text-ink">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <Link href="/admin" className="group flex items-center gap-3">
            <Image
              src="/logo.webp"
              alt="Invitation Studio"
              width={44}
              height={44}
              priority
              className="size-11 object-contain transition duration-300 group-hover:scale-105"
            />
            <span className="leading-tight">
              <span className="block font-display text-xl text-ink sm:text-2xl">Requests</span>
              <span className="block text-[11px] tracking-[0.2em] text-gold uppercase">Admin dashboard</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {pending > 0 ? (
              <Link
                href="/admin?status=pending"
                className="hidden items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-200 sm:inline-flex"
              >
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-500 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-amber-500" />
                </span>
                {pending} pending
              </Link>
            ) : null}
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3 py-1.5 text-sm text-ink transition hover:-translate-y-0.5 hover:border-gold hover:shadow-sm"
            >
              <LuExternalLink aria-hidden className="size-3.5" />
              <span className="hidden sm:inline">View site</span>
            </Link>
            <form action={logoutAction}>
              <button className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-ink-muted transition hover:bg-red-50 hover:text-red-700">
                <LuLogOut aria-hidden className="size-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</div>
    </div>
  );
}
