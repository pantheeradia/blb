"use client";

import Link from "next/link";
import { CircularTestimonials } from "@/components/ui/circular-testimonials";
import { type Product } from "@/types";
import { useCartStore } from "@/store/cart";
import { ArrowUpRight, Plus } from "lucide-react";
import { formatPriceDisplay, requiresOptionSelection } from "@/lib/productOptions";

interface Props {
  products: Product[];
}

function ProductAction({ product }: { product: Product }) {
  const { addItem } = useCartStore();
  const isComingSoon = Boolean(product.comingSoon);
  const needsOptions = requiresOptionSelection(product.category, product.weightOptions ?? [], product.brewingEquipmentOptions ?? []) || (product.options?.variants.length ?? 0) > 0;
  const actionClass = "flex min-h-11 w-full items-center justify-between rounded-full border border-espresso-brown bg-transparent px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-espresso-brown transition-colors hover:bg-espresso-brown hover:text-beige focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso-brown";
  const content = <><span>{isComingSoon ? "Coming soon" : !product.inStock ? "Sold out" : needsOptions ? "Choose options" : "Add to bag"}</span>{isComingSoon ? <span className="ml-3 border-l border-current/25 pl-3 text-[9px] tracking-[0.12em]">Soon</span> : <span aria-hidden="true" className="ml-3 flex h-6 w-7 items-center justify-end border-l border-current/25"><Plus size={16} /></span>}</>;

  if (isComingSoon) return <button type="button" disabled className={`${actionClass} cursor-not-allowed border-espresso-brown/30 bg-espresso-brown/10 text-espresso-brown/70 hover:bg-espresso-brown/10 hover:text-espresso-brown/70`}>{content}</button>;
  if (!product.inStock) return <button type="button" disabled className={`${actionClass} cursor-not-allowed opacity-50`}>{content}</button>;
  if (needsOptions) {
    return <Link href={`/shop/${product.slug}`} aria-label={`Buy ${product.name} - choose options`} className={actionClass}>{content}</Link>;
  }
  return <button type="button" aria-label={`Add ${product.name} to bag`} onClick={() => addItem(product)} className={actionClass}>{content}</button>;
}

export function FeaturedProducts({ products }: Props) {
  if (products.length === 0) return null;

  const orderedProducts = [...products].sort((a, b) => Number(Boolean(a.comingSoon)) - Number(Boolean(b.comingSoon)));
  const slides = orderedProducts.map((product) => ({
    name: product.name,
    designation: product.categoryLabel ?? product.category.replaceAll("-", " "),
    quote: product.notes?.filter(Boolean).join(" · ") || product.shortDescription,
    src: product.images.find(Boolean) ?? "",
    detail: <p className="text-xl font-semibold tabular-nums text-espresso-brown">{formatPriceDisplay(product.price, product.weightOptions ?? [])}</p>,
    action: <div className="space-y-4"><ProductAction product={product} /><Link href={`/shop/${product.slug}`} className="inline-flex min-h-11 items-center gap-2 text-xs text-espresso-brown/80 underline underline-offset-4 hover:text-espresso-brown">View product details <ArrowUpRight size={14} aria-hidden="true" /></Link></div>,
  }));

  return (
    <section
      id="bestsellers"
      aria-labelledby="bestsellers-heading"
      className="relative scroll-mt-24 overflow-hidden bg-[#c8e6d0] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <header className="mb-2 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-espresso-brown">The most-loved blends</p>
            <h2 id="bestsellers-heading" className="font-serif text-4xl leading-tight tracking-[-0.025em] text-espresso-brown sm:text-[54px]">Bestsellers.</h2>
            <p className="mt-3 max-w-lg text-sm leading-7 text-espresso-brown/85 sm:text-base">Find your everyday favourite, from a bold morning brew to a slow afternoon cup.</p>
          </div>
          <Link href="/shop" className="inline-flex min-h-11 items-center gap-3 border-b border-espresso-brown text-xs font-medium text-espresso-brown transition-colors hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso-brown">Explore the collection <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </header>
        <CircularTestimonials
          key={orderedProducts.map((product) => product.id).join(",")}
          testimonials={slides}
          autoplay={false}
          label="Bestseller"
          colors={{
            name: "#4A2511",
            designation: "#4A2511",
            testimony: "#4A2511",
            arrowBackground: "#4A2511",
            arrowForeground: "#F5EFE4",
            arrowHoverBackground: "#4A2511",
          }}
        />
      </div>
    </section>
  );
}
