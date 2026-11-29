import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <main dir="ltr" lang="en" className="flex min-h-svh items-center justify-center bg-ivory px-4">
      <div className="w-full max-w-sm rounded-2xl border border-ink/10 bg-white p-6 shadow-sm">
        <h1 className="font-display text-3xl text-ink">Dashboard</h1>
        <p className="mt-1 mb-6 text-sm text-ink-muted">Invitation requests</p>
        {adminConfigured() ? (
          <LoginForm />
        ) : (
          <p className="text-sm text-rose">
            Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET (32+ characters) to enable the dashboard.
          </p>
        )}
      </div>
    </main>
  );
}
