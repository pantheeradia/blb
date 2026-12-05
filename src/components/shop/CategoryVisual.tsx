import { Bean, Coffee, Leaf, Dumbbell, CupSoda, Droplets, Gift, ShoppingBag } from "lucide-react";
import { LoadingImage } from "@/components/LoadingImage";
import type { StorefrontCategory } from "@/lib/storefrontCategories";

const ICONS = { beans: Bean, coffee: Coffee, tea: Leaf, protein: Dumbbell, matcha: CupSoda, concentrate: Droplets, gift: Gift, merchandise: ShoppingBag };

export function CategoryVisual({ category, image, sizes = "128px" }: { category: StorefrontCategory; image?: string; sizes?: string }) {
  const src = category.image ?? image;
  const Icon = ICONS[category.icon];
  const isHoyya = category.slug.startsWith("hoyya-");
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
          // HOYYA packshots are already photographed on a matching beige
          // studio backdrop, so they can fill the frame as-is.
          ? "object-contain"
          : isMerchandise || isGifting
            // Real lifestyle photos (not on a plain background): keep the
            // whole photo uncropped, with padding so the same beige shows
            // around every edge, but skip the multiply blend since it would
            // muddy their natural colours.
            ? "object-contain p-3"
            // White-background product shots: multiply makes the white
            // disappear into the beige circle, giving a seamless backdrop.
            : "object-contain p-3 mix-blend-multiply"
        // No manually set category image — falls back to a live product
        // photo of unknown background; pad it the same way for consistency.
        : "object-contain p-3"}
    />
  ) : (
    <span className="flex h-full w-full items-center justify-center text-[#8a6542]" aria-hidden="true"><Icon className="h-[38%] w-[38%]" strokeWidth={1.25} /></span>
  );
}
