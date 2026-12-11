"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Period = "current" | "1m" | "3m";

interface Props {
  data: Record<Period, { revenue: number; orders: number }>;
}

export function RevenueOrdersWidget({ data }: Props) {
  const [period, setPeriod] = useState<Period>("current");
  const router = useRouter();
  const { revenue, orders } = data[period];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded p-5">
      <div className="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-gray-400 text-xs uppercase tracking-wider">Revenue &amp; Orders</p>
        <div className="scrollbar-hide flex max-w-full overflow-x-auto text-xs border border-gray-700 rounded">
          <button
            onClick={() => setPeriod("current")}
            className={`shrink-0 px-3 py-2 transition-colors ${period === "current" ? "bg-amber-600 text-white" : "text-gray-400 hover:text-white"}`}
          >
            This Month
          </button>
          <button
            onClick={() => setPeriod("1m")}
            className={`shrink-0 px-3 py-2 transition-colors ${period === "1m" ? "bg-amber-600 text-white" : "text-gray-400 hover:text-white"}`}
          >
            Last Month
          </button>
          <button
            onClick={() => setPeriod("3m")}
            className={`shrink-0 px-3 py-2 transition-colors ${period === "3m" ? "bg-amber-600 text-white" : "text-gray-400 hover:text-white"}`}
          >
            Last 3 Months
          </button>
        </div>
      </div>
      <div
        className="flex flex-col items-start gap-3 cursor-pointer group sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-6 lg:gap-8"
        onClick={() => router.push("/admin/analytics")}
        title="View in Analytics"
      >
        <div className="flex items-baseline gap-3">
          <p className="text-gray-500 text-xs">Revenue</p>
          <p className="text-white text-xl font-semibold tabular-nums group-hover:text-amber-400 transition-colors sm:text-2xl">₹{revenue.toLocaleString("en-IN")}</p>
        </div>
        <div className="hidden h-6 w-px bg-gray-700 sm:block" />
        <div className="flex items-baseline gap-3">
          <p className="text-gray-500 text-xs">Orders</p>
          <p className="text-white text-xl font-semibold tabular-nums group-hover:text-amber-400 transition-colors sm:text-2xl">{orders}</p>
        </div>
        <span className="text-gray-600 text-xs group-hover:text-amber-500 transition-colors sm:ml-auto">View analytics →</span>
      </div>
    </div>
  );
}
