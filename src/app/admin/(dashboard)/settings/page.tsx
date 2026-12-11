import Link from "next/link";
import { db } from "@/db/client";
import { settings } from "@/db/schema";
import { SettingsClient } from "./SettingsClient";
import { ChangePassword } from "./ChangePassword";

export default async function SettingsPage() {
  const rows = await db.select().from(settings).orderBy(settings.key);

  return (
    <div className="max-w-4xl space-y-8 p-4 sm:p-6 lg:p-8">
      <div className="bg-gray-900 border border-gray-800 rounded p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-white text-lg font-semibold">Homepage Hero Images &amp; Video</h2>
          <p className="text-gray-500 text-sm mt-1">
            Upload, replace, or reorder the hero video and slideshow images on the home page.
          </p>
        </div>
        <Link
          href="/admin/hero"
          className="bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium px-4 py-2 rounded transition-colors"
        >
          Manage Homepage Hero →
        </Link>
      </div>

      <div>
        <div className="mb-8">
          <h1 className="text-white text-2xl font-semibold">Invoice Settings</h1>
          <p className="text-gray-500 text-sm mt-1">Configure invoice details, tax rates, and bank information.</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded p-6">
          <SettingsClient rows={rows} />
        </div>
      </div>

      <div>
        <div className="mb-4">
          <h2 className="text-white text-xl font-semibold">Admin Password</h2>
          <p className="text-gray-500 text-sm mt-1">Change the password used to sign in to this dashboard.</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded p-6">
          <ChangePassword />
        </div>
      </div>
    </div>
  );
}
