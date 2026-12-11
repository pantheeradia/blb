import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/adminAuth";
import { SentryTestButtons } from "./SentryTestButtons";

export const metadata: Metadata = {
  title: "Sentry Test | Bean Leaf Brew",
  robots: { index: false, follow: false },
};

export default async function SentryTestPage() {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen bg-beige px-5 py-16 text-espresso">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-lilac">
          Diagnostics
        </p>
        <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">
          Test Sentry
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7">
          Use these controls to send deliberate test errors through the browser
          and server SDKs. You must be signed in as an administrator. Each test
          creates an issue in Sentry.
        </p>

        <SentryTestButtons />

        <Link
          href="/admin"
          className="mt-10 inline-flex min-h-11 items-center border-b border-current text-sm font-semibold"
        >
          Return to admin
        </Link>
      </div>
    </main>
  );
}
