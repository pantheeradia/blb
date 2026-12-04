import { Bean, Coffee, Leaf, Dumbbell, CupSoda, Droplets, Gift, ShoppingBag } from "lucide-react";
import { LoadingImage } from "@/components/LoadingImage";
import type { StorefrontCategory } from "@/lib/storefrontCategories";

const ICONS = { beans: Bean, coffee: Coffee, tea: Leaf, protein: Dumbbell, matcha: CupSoda, concentrate: Droplets, gift: Gift, merchandise: ShoppingBag };

export function CategoryVisual({ category, image, sizes = "128px" }: { category: StorefrontCategory; image?: string; sizes?: string }) {
  const src = category.image ?? image;
  const Icon = ICONS[category.icon];
  const isHoyya = category.slug.startsWith("hoyya-");
  const isConcentrate = category.slug === "filter-coffee-decoction";
  const isMerchandise = category.slug === "merchandise-accessories";
  const isGifting = category.slug === "gifting";
  return src ? (
    <LoadingImage
      src={src}
      alt=""
      fill
      sizes={sizes}
      className={category.image
        ? isHoyya
          ? "object-contain" // HOYYA range pictures fit the frame without looking zoomed in; container size stays the same
          : isConcentrate || isMerchandise || isGifting
            ? "object-cover"
            : "object-contain p-3 mix-blend-multiply"
        : "object-cover"}
    />
  ) : (
    <span className="flex h-full w-full items-center justify-center text-[#8a6542]" aria-hidden="true"><Icon className="h-[38%] w-[38%]" strokeWidth={1.25} /></span>
  );
}
