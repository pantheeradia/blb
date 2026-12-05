"use client";

import { useState } from "react";
import Link from "next/link";
import { LoadingImage as Image } from "@/components/LoadingImage";
import { ArrowUpRight, ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import { type Product } from "@/types";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { formatPriceDisplay, requiresOptionSelection } from "@/lib/productOptions";
import { INSTANT_PREMIX_CATEGORY } from "@/lib/instantPremixOptions";
import { cn } from "@/lib/utils";
import { useScrollReveal } from "@/components/ScrollReveal";

interface Props {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: Props) {
  const { addItem } = useCartStore();
  const [revealRef, revealClass] = useScrollReveal<HTMLElement>();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  const weightOptions = product.weightOptions ?? [];
  const equipmentOptions = product.brewingEquipmentOptions ?? [];
  const instantPremixVariants = product.options?.variants ?? [];
  const needsSelection = requiresOptionSelection(
    product.category,
    weightOptions,
    equipmentOptions
  );
  const needsVariantSelection =
    product.category === INSTANT_PREMIX_CATEGORY && instantPremixVariants.length > 0;

  const isComingSoon = Boolean(product.comingSoon);
  const validImages = product.images.filter(Boolean);
  const hasMultipleImages = !isComingSoon && validImages.length > 1;
  const currentImage = validImages[currentImageIndex] ?? null;
  const detailHref = "/shop/" + product.slug;

  const showPreviousImage = () => {
    setCurrentImageIndex((current) =>
      current === 0 ? validImages.length - 1 : current - 1
    );
    setImageError(false);
  };

  const showNextImage = () => {
    setCurrentImageIndex((current) =>
      current === validImages.length - 1 ? 0 : current + 1
    );
    setImageError(false);
  };

  return (
    <article
      ref={revealRef}
      className={cn("group flex min-w-0 flex-col", revealClass)}
      onMouseLeave={() => {
        setCurrentImageIndex(0);
        setImageError(false);
      }}
    >
      <div className="relative aspect-[5/5.35] overflow-hidden bg-[#e6d9ca]">
        {isComingSoon ? (
          <div aria-label={product.name} className="absolute inset-0 z-0">
            {currentImage && !imageError ? (
              <Image
                src={currentImage}
                alt={product.name}
                fill
                fetchPriority={priority ? "high" : "auto"}
                className="object-cover opacity-[0.7]"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                onError={() => setImageError(true)}
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center px-6 text-center text-xs text-[#887260]">
                Product image unavailable
              </span>
            )}
          </div>
        ) : (
        <Link
          href={detailHref}
          aria-label={"View " + product.name}
          className="absolute inset-0 z-0 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#27150e]"
        >
          {currentImage && !imageError ? (
            <Image
              src={currentImage}
              alt={product.name}
              fill
              fetchPriority={priority ? "high" : "auto"}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              onError={() => setImageError(true)}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center px-6 text-center text-xs text-[#887260]">
              Product image unavailable
            </span>
          )}
        </Link>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#27150e]/20 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        {isComingSoon && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-end bg-gradient-to-t from-[#27150e]/65 via-[#27150e]/10 to-transparent p-4 sm:p-5">
            <div className="border-l-2 border-[#d7a35f] pl-3">
              <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-[#fffaf2]/75">
                A new arrival
              </p>
              <p className="mt-1 font-serif text-lg leading-tight text-[#fffaf2]">
                On its way
              </p>
            </div>
          </div>
        )}

        {hasMultipleImages && (
          <>
            <button
              type="button"
              onClick={showPreviousImage}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center bg-[#faf5ed]/92 text-[#27150e] opacity-0 transition-all duration-300 hover:bg-[#faf5ed] focus:opacity-100 group-hover:opacity-100"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={showNextImage}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center bg-[#faf5ed]/92 text-[#27150e] opacity-0 transition-all duration-300 hover:bg-[#faf5ed] focus:opacity-100 group-hover:opacity-100"
            >
              <ChevronRight size={15} />
            </button>
            <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
              {validImages.map((image, index) => (
                <button
                  key={image + index}
                  type="button"
                  onClick={() => {
                    setCurrentImageIndex(index);
                    setImageError(false);
                  }}
                  aria-label={"View product image " + (index + 1)}
                  className={cn(
                    "h-1.5 bg-[#faf5ed]/65 transition-all duration-300",
                    index === currentImageIndex ? "w-6 bg-[#faf5ed]" : "w-1.5 hover:bg-[#faf5ed]"
                  )}
                />
              ))}
            </div>
          </>
        )}

        {product.regularPrice && !isComingSoon && (
          <span className="absolute left-3 top-3 z-10 bg-[#aa7040] px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-[#fffaf2]">
            Sale
          </span>
        )}
        {isComingSoon ? (
          <span className="absolute left-3 top-3 z-10 border border-[#fffaf2]/70 bg-[#fffaf2]/95 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-[#5b3821]">
            Coming soon
          </span>
        ) : !product.inStock && (
          <span className="absolute right-3 top-3 z-10 bg-[#27150e] px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-[#fffaf2]">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-[#8f5e3b]">
          {product.categoryLabel ?? product.category}
          {product.weight ? " · " + product.weight : ""}
        </p>

        {isComingSoon ? (
          <h3 className="mt-2 font-serif text-[1.55rem] leading-[1.05] tracking-[-0.025em] text-[#27150e]">
            {product.name}
          </h3>
        ) : (
          <Link
            href={detailHref}
            className="mt-2 block focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#27150e]"
          >
            <h3 className="font-serif text-[1.55rem] leading-[1.05] tracking-[-0.025em] text-[#27150e] transition-colors duration-300 group-hover:text-[#7a4b30]">
              {product.name}
            </h3>
          </Link>
        )}

        <p className="mt-2.5 line-clamp-2 text-xs leading-5 text-[#705b4c]">
          {product.shortDescription}
        </p>

        {(product.notes?.length ?? 0) > 0 && (
          <p className="mt-3 text-[9px] uppercase tracking-[0.13em] text-[#897361]">
            {product.notes?.slice(0, 3).join(" / ")}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-[#d2c0ac] pt-4">
          <div>
            <p className="text-[8px] uppercase tracking-[0.14em] text-[#897361]">From</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold tabular-nums text-[#27150e]">
                {formatPriceDisplay(product.price, weightOptions)}
              </span>
              {product.regularPrice && weightOptions.length === 0 && !needsVariantSelection && (
                <span className="text-[10px] tabular-nums text-[#897361] line-through">
                  {formatPrice(product.regularPrice)}
                </span>
              )}
            </div>
          </div>

          {isComingSoon ? (
            <button
              type="button"
              disabled
              className="inline-flex min-h-10 cursor-not-allowed items-center border border-[#cdbba7] bg-[#f7f0e7] px-4 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#705b4c]"
            >
              Coming soon
            </button>
          ) : !product.inStock ? (
            <button
              type="button"
              disabled
              className="min-h-10 border border-[#cdbba7] px-4 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#897361]"
            >
              Unavailable
            </button>
          ) : needsSelection || needsVariantSelection ? (
            <Link
              href={detailHref}
              className="inline-flex min-h-10 items-center gap-2 bg-[#27150e] px-4 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#fffaf2] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#543222]"
            >
              Select <ArrowUpRight size={13} />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => addItem(product)}
              className="inline-flex min-h-10 items-center gap-2 bg-[#27150e] px-4 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#fffaf2] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#543222] active:translate-y-0"
            >
              <ShoppingBag size={12} />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
