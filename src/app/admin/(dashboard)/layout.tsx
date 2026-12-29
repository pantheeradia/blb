import Link from "next/link";
import { AdminLogout } from "./AdminLogout";
import { db } from "@/db/client";
import { orders } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { cache, Suspense } from "react";

// Admin dashboard must always reflect the latest DB state (orders, coupons, etc.).
// Without this, these pages are prerendered/cached and show stale data after edits.
export const dynamic = "force-dynamic";

const getPendingCount = cache(async () => {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(orders)
    .where(eq(orders.status, "pending"));
  return Number(count);
});

async function PendingOrdersBadge() {
  const pendingCount = await getPendingCount();
  if (pendingCount <= 0) return null;
  return (
    <span className="min-w-[18px] rounded-full bg-red-600 px-1.5 py-0.5 text-center text-xs font-bold leading-none text-white">
      {pendingCount}
    </span>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const navItems = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/analytics", label: "Analytics" },
    { href: "/admin/orders", label: "Orders" },
    { href: "/admin/products", label: "Products" },
    { href: "/admin/customers", label: "Customers" },
    { href: "/admin/coupons", label: "Coupons" },
    { href: "/admin/hero", label: "Home Hero" },
    { href: "/admin/category-images", label: "Category Images" },
    { href: "/admin/settings", label: "Settings" },
  ];

  const nav = (
    <>
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="flex min-h-11 shrink-0 items-center justify-between gap-3 rounded px-3 py-2 text-sm text-gray-300 transition-colors hover:bg-gray-800 hover:text-white"
        >
          <span>{item.label}</span>
          {item.href === "/admin/orders" ? (
            <Suspense fallback={<span aria-label="Loading pending order count" className="h-4 w-5 rounded-full bg-gray-700 motion-safe:animate-pulse" />}>
              <PendingOrdersBadge />
            </Suspense>
          ) : null}
        </Link>
      ))}
    </>
  );

  return (
    <div className="admin-shell fixed inset-0 flex overflow-hidden bg-gray-950">
      <aside className="admin-sidebar hidden w-56 flex-shrink-0 flex-col border-r border-gray-800 bg-gray-900 lg:flex">
        <div className="px-5 py-5 border-b border-gray-800">
          <p className="text-white font-semibold text-sm">Bean Leaf Brew</p>
          <p className="text-gray-500 text-xs mt-0.5">Admin Panel</p>
        </div>
        <nav aria-label="Admin navigation" className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
          {nav}
        </nav>
        <div className="px-3 py-4 border-t border-gray-800">
          <Link
            href="/"
            target="_blank"
            className="block px-3 py-2 text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            ← View site
          </Link>
          <AdminLogout />
        </div>
      </aside>
      <div className="admin-shell-content flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="admin-mobile-header flex-shrink-0 border-b border-gray-800 bg-gray-900 lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">Bean Leaf Brew</p>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
            <Link
              href="/"
              target="_blank"
              className="flex min-h-11 flex-shrink-0 items-center rounded px-3 text-xs text-gray-300 hover:bg-gray-800 hover:text-white"
            >
              View site
            </Link>
          </div>
          <nav aria-label="Admin navigation" className="scrollbar-hide flex gap-1 overflow-x-auto px-3 pb-2">
            {nav}
          </nav>
          <div className="border-t border-gray-800 px-3 py-1">
            <AdminLogout />
          </div>
        </header>
        <main className="admin-main min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain bg-gray-950">
          {children}
        </main>
      </div>
    </div>
  );
}
