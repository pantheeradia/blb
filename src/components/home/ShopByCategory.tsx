import Link from "next/link";
import { collectionHref } from "@/lib/storefrontCategories";
import { getStorefrontCategories } from "@/lib/categoryImages";
import { CategoryVisual } from "@/components/shop/CategoryVisual";
import type { Product } from "@/types";

export default async function ShopByCategory({ products = [] }: { products?: Product[] }) {
  const categories = await getStorefrontCategories();
  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="relative scroll-mt-24 border-b border-[#e7dccd] bg-white py-10 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <header className="mb-7 text-center sm:mb-9">
          <div>
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#8f6a47]">The Bean Leaf Brew collection</p>
            <h2 id="collections-heading" className="font-serif text-3xl leading-tight tracking-[-0.025em] text-[#302016] sm:text-4xl">Shop by category</h2>
          </div>
        </header>
        <div className="grid grid-cols-2 justify-center gap-x-4 gap-y-8 sm:grid-cols-5 sm:gap-x-5">
          {categories.map((category) => {
            const image =
              category.comingSoon || category.slug === "filter-coffee-decoction"
                ? undefined
                : products.find((product) => product.category === category.slug && product.images.some(Boolean))?.images.find(Boolean);
            return (
              <Link key={category.slug} href={collectionHref(category.slug)} className="group mx-auto flex min-w-0 w-full max-w-40 flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8f5e3b]">
                <span className="relative mb-3 block aspect-square w-full max-w-40 overflow-hidden rounded-full border border-[#e6d8c5] bg-[#eee3d2] transition-[transform,border-color,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:border-[#b28b61] group-hover:shadow-[0_8px_20px_-12px_rgba(94,60,30,0.35)] motion-reduce:transform-none">
                  <CategoryVisual category={category} image={image} sizes="(max-width: 767px) 44vw, 160px" />
                </span>
                <span className="max-w-40 text-center text-sm font-medium leading-5 text-[#4d3826]">{category.name}</span>
                {category.comingSoon && <span className="mt-1 text-[9px] uppercase tracking-[0.08em] text-[#987e61]">Coming soon</span>}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
