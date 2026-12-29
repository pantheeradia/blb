import { Suspense } from "react";
import { db } from "@/db/client";
import { orders } from "@/db/schema";
import { sql } from "drizzle-orm";
import { PeriodCharts } from "./PeriodCharts";
import Link from "next/link";

type Preset = "this-month" | "last-month" | "3-months" | "6-months";

const PRESETS: { key: Preset; label: string }[] = [
  { key: "this-month",  label: "This Month"    },
  { key: "last-month",  label: "Last Month"    },
  { key: "3-months",    label: "Last 3 Months" },
  { key: "6-months",    label: "Last 6 Months" },
];

function getRange(preset: Preset, now: Date): { start: string; end: string; label: string; groupByDay: boolean } {
  const y = now.getFullYear(), m = now.getMonth();

  if (preset === "this-month") {
    const start = new Date(y, m, 1).toISOString().slice(0, 10);
    const end   = new Date(y, m + 1, 1).toISOString().slice(0, 10);
    return { start, end, label: now.toLocaleString("default", { month: "long", year: "numeric" }), groupByDay: true };
  }
  if (preset === "last-month") {
    const start = new Date(y, m - 1, 1).toISOString().slice(0, 10);
    const end   = new Date(y, m,     1).toISOString().slice(0, 10);
    const d     = new Date(y, m - 1, 1);
    return { start, end, label: d.toLocaleString("default", { month: "long", year: "numeric" }), groupByDay: true };
  }
  if (preset === "3-months") {
    const start = new Date(y, m - 2, 1).toISOString().slice(0, 10);
    const end   = new Date(y, m + 1, 1).toISOString().slice(0, 10);
    return { start, end, label: "Last 3 Months", groupByDay: false };
  }
  // 6-months
  const start = new Date(y, m - 5, 1).toISOString().slice(0, 10);
  const end   = new Date(y, m + 1, 1).toISOString().slice(0, 10);
  return { start, end, label: "Last 6 Months", groupByDay: false };
}

function ChartsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="bg-gray-900 border border-gray-800 rounded p-5 h-72 animate-pulse" />
      <div className="bg-gray-900 border border-gray-800 rounded h-48 animate-pulse" />
    </div>
  );
}

async function SummaryMetrics({ now }: { now: Date }) {
  // AOV and this-month orders (always current, not affected by filter)
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const nextMonthStart    = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString().slice(0, 10);

  const [summary] = await db.select({
    revenue: sql<number>`coalesce(sum(${orders.total}), 0)`,
    count: sql<number>`count(*)`,
    thisMonthCount: sql<number>`count(case when ${orders.createdAt} >= ${currentMonthStart} and ${orders.createdAt} < ${nextMonthStart} then 1 end)`,
  }).from(orders);

  const totalRevenue    = Number(summary?.revenue ?? 0);
  const totalOrders     = Number(summary?.count ?? 0);
  const aov             = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
  const thisMonthOrders = Number(summary?.thisMonthCount ?? 0);
  const monthLabel      = now.toLocaleString("default", { month: "short", year: "numeric" });

  return (
    <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
      <div className="bg-gray-900 border border-gray-800 p-5 rounded">
        <p className="text-gray-400 text-xs uppercase tracking-wider mb-2">Avg Order Value</p>
        <p className="text-white text-2xl font-semibold">₹{aov.toLocaleString("en-IN")}</p>
      </div>
      <div className="bg-gray-900 border border-gray-800 p-5 rounded">
        <p className="text-gray-400 text-xs uppercase tracking-wider mb-2">Orders - {monthLabel}</p>
        <p className="text-white text-2xl font-semibold">{thisMonthOrders}</p>
      </div>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
      {[0, 1].map((i) => (
        <div key={i} className="bg-gray-900 border border-gray-800 p-5 rounded h-24 animate-pulse" />
      ))}
    </div>
  );
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ preset?: string }>;
}) {
  const { preset: presetParam } = await searchParams;
  const preset: Preset = (PRESETS.find((p) => p.key === presetParam)?.key) ?? "this-month";
  const now = new Date();
  const { start, end, label, groupByDay } = getRange(preset, now);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-white text-2xl font-semibold mb-8">Analytics</h1>

      {/* Independent sections can load concurrently instead of waiting for metrics. */}
      <Suspense fallback={<SummarySkeleton />}>
        <SummaryMetrics now={now} />
      </Suspense>

      {/* Preset filter */}
      <div className="flex items-center gap-1 mb-6">
        {PRESETS.map((p) => (
          <Link
            key={p.key}
            href={`/admin/analytics?preset=${p.key}`}
            className={`text-xs px-3 py-1.5 rounded border transition-colors ${
              p.key === preset
                ? "bg-amber-600 border-amber-600 text-black font-semibold"
                : "bg-transparent border-gray-700 text-gray-400 hover:text-white"
            }`}
          >
            {p.label}
          </Link>
        ))}
      </div>

      <Suspense key={preset} fallback={<ChartsSkeleton />}>
        <PeriodCharts
          periodStart={start}
          periodEnd={end}
          periodLabel={label}
          groupByDay={groupByDay}
        />
      </Suspense>
    </div>
  );
}
