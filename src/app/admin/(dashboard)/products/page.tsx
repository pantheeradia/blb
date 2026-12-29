import { db } from "@/db/client";
import { products } from "@/db/schema";
import { and, or, like, eq, desc, sql } from "drizzle-orm";
import Image from "next/image";
import Link from "next/link";
import { AddProductButton, EditProductButton, DeleteProductButton, ToggleStockButton, ToggleVisibilityButton, ToggleComingSoonButton } from "./ProductActions";
import { SearchInput } from "../_components/SearchInput";
import { Pagination } from "../_components/Pagination";
import { CATEGORIES, getCategoryLabel } from "@/lib/categories";
import { AdminListSkeleton } from "../_components/AdminListSkeleton";
import { Suspense } from "react";

const PAGE_SIZE = 25;

const STOCK_OPTIONS = [
  { key: "all",    label: "All Stock" },
  { key: "in",     label: "In Stock" },
  { key: "out",    label: "Out of Stock" },
] as const;

type StockKey = (typeof STOCK_OPTIONS)[number]["key"];

type ProductsSearchParams = { q?: string; category?: string; stock?: string; page?: string };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<ProductsSearchParams>;
}) {
  const params = await searchParams;
  return (
    <Suspense key={JSON.stringify([params.category, params.stock, params.page])} fallback={<AdminListSkeleton title="products" />}>
      <ProductsList params={params} />
    </Suspense>
  );
}

async function ProductsList({ params }: { params: ProductsSearchParams }) {
  const { q, category: categoryParam, stock: stockParam, page: pageParam } = params;

  const CATEGORY_TABS = [
    { key: "all", label: "All" },
    ...CATEGORIES.map((c) => ({ key: c.slug, label: c.name })),
  ];

  const activeCategory: string =
    CATEGORY_TABS.find((t) => t.key === categoryParam)?.key ?? "all";
  const activeStock: StockKey =
    STOCK_OPTIONS.find((t) => t.key === stockParam)?.key ?? "all";
  const search = q?.trim() || undefined;
  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);

  const stockFilter =
    activeStock === "in"  ? eq(products.inStock, true)  :
    activeStock === "out" ? eq(products.inStock, false) :
    undefined;
  const searchFilter = search
    ? or(like(products.name, `%${search}%`), like(products.slug, `%${search}%`))
    : undefined;

  const categoryFilter = activeCategory === "all" ? undefined : eq(products.category, activeCategory);
  const listFilter = and(stockFilter, searchFilter, categoryFilter);
  const countFilter = and(stockFilter, searchFilter);

  const [rows, categoryCounts] = await Promise.all([
    db.select()
      .from(products)
      .where(listFilter)
      .orderBy(desc(products.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ category: products.category, count: sql<number>`count(*)` })
      .from(products)
      .where(countFilter)
      .groupBy(products.category),
  ]);

  const categoryCount = Object.fromEntries(
    categoryCounts.map((row) => [row.category, Number(row.count)])
  ) as Record<string, number>;
  const totalProductCount = categoryCounts.reduce((sum, row) => sum + Number(row.count), 0);
  // Group counts already include stock and search filters, so they also
  // provide the exact pagination total for the selected category.
  const total = activeCategory === "all" ? totalProductCount : (categoryCount[activeCategory] ?? 0);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  // baseParams for SearchInput (preserves category + stock, not q or page)
  const baseParamsForSearch = new URLSearchParams();
  if (activeCategory !== "all") baseParamsForSearch.set("category", activeCategory);
  if (activeStock !== "all") baseParamsForSearch.set("stock", activeStock);

  const baseParamsForPagination = new URLSearchParams(baseParamsForSearch);
  if (search) baseParamsForPagination.set("q", search);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-white text-2xl font-semibold">Products</h1>
          <p className="text-gray-500 text-xs mt-1">{total} product{total !== 1 ? "s" : ""}</p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <SearchInput
            placeholder="Search products…"
            defaultValue={search}
            pathname="/admin/products"
            baseParams={baseParamsForSearch.toString()}
          />
          <AddProductButton />
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="scrollbar-hide flex gap-1 overflow-x-auto border-b border-gray-800">
          {CATEGORY_TABS.map((tab) => {
            const count = tab.key === "all" ? totalProductCount : (categoryCount[tab.key] ?? 0);
            const isActive = tab.key === activeCategory;
            const tabHref = `/admin/products?category=${tab.key}${search ? `&q=${encodeURIComponent(search)}` : ""}${activeStock !== "all" ? `&stock=${activeStock}` : ""}`;
            return (
              <Link
                key={tab.key}
                href={tabHref}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                  isActive
                    ? "border-amber-500 text-white"
                    : "border-transparent text-gray-400 hover:text-gray-200"
                }`}
              >
                {tab.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                  isActive ? "bg-gray-700 text-gray-200" : "bg-gray-800 text-gray-500"
                }`}>
                  {count}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {STOCK_OPTIONS.map((opt) => {
            const isActive = opt.key === activeStock;
            const href = `/admin/products?stock=${opt.key}${activeCategory !== "all" ? `&category=${activeCategory}` : ""}${search ? `&q=${encodeURIComponent(search)}` : ""}`;
            return (
              <Link
                key={opt.key}
                href={href}
                className={`text-xs px-3 py-1.5 rounded border transition-colors ${
                  isActive
                    ? "bg-gray-700 border-gray-600 text-white"
                    : "bg-transparent border-gray-700 text-gray-500 hover:text-gray-300"
                }`}
              >
                {opt.label}
              </Link>
            );
          })}
        </div>
      </div>

      {search && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-gray-400 text-xs">
            {total} result{total !== 1 ? "s" : ""} for &ldquo;{search}&rdquo;
          </span>
          <Link
            href={`/admin/products${activeCategory !== "all" ? `?category=${activeCategory}` : ""}${activeStock !== "all" ? `${activeCategory !== "all" ? "&" : "?"}stock=${activeStock}` : ""}`}
            className="text-amber-500 hover:text-amber-400 text-xs transition-colors"
          >
            Clear
          </Link>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded p-12 text-center">
          <p className="text-gray-500 text-sm">
            {search ? `No products matching "${search}"` : "No products found."}
          </p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded overflow-x-auto">
          <table className="admin-data-table w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Product</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Category</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Price</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Weight</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Stock</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Visibility</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Featured</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Coming Soon</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((product) => {
                const images = JSON.parse(product.images || "[]") as string[];
                return (
                  <tr key={product.id} className="border-b border-gray-800 hover:bg-gray-800/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-800 overflow-hidden rounded flex-shrink-0">
                          {images[0] ? (
                            <Image src={images[0]} alt={product.name} width={40} height={40} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs">-</div>
                          )}
                        </div>
                        <div>
                          <p className="text-gray-200 font-medium">{product.name}</p>
                          <p className="text-gray-500 text-xs">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded">
                        {getCategoryLabel(product.category)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-200">
                      ₹{product.price}
                      {product.regularPrice && (
                        <span className="ml-1 text-gray-500 line-through text-xs">₹{product.regularPrice}</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-gray-400">{product.weight ?? "-"}</td>
                    <td className="px-5 py-3">
                      <ToggleStockButton id={product.id} inStock={Boolean(product.inStock)} />
                    </td>
                    <td className="px-5 py-3">
                      <ToggleVisibilityButton id={product.id} visible={Boolean(product.visible)} />
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded ${Boolean(product.featured) ? "bg-amber-900 text-amber-300" : "text-gray-600"}`}>
                        {Boolean(product.featured) ? "Featured" : "-"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <ToggleComingSoonButton id={product.id} comingSoon={Boolean(product.comingSoon)} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <EditProductButton product={product} />
                        <DeleteProductButton id={product.id} name={product.name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            pageSize={PAGE_SIZE}
            pathname="/admin/products"
            baseParams={baseParamsForPagination.toString()}
          />
        </div>
      )}
    </div>
  );
}
