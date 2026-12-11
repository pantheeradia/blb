import Link from "next/link";
import { fetchHeroConfigFromDb } from "@/lib/hero";
import { HeroMediaManager } from "./HeroMediaManager";

export default async function AdminHeroPage() {
  const heroConfig = await fetchHeroConfigFromDb();

  return (
    <div className="max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-white text-2xl font-semibold">Homepage Hero</h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage the hero video and carousel images displayed at the top of the home page.
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="text-xs text-amber-400 hover:text-amber-300 border border-amber-500/40 bg-amber-600/10 px-3.5 py-2 rounded transition-colors"
        >
          Preview Homepage ↗
        </Link>
      </div>

      <HeroMediaManager initialConfig={heroConfig} />
    </div>
  );
}
