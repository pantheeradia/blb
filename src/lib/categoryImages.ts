import { db } from "@/db/client";
import { settings } from "@/db/schema";
import { revalidateTag, unstable_cache } from "next/cache";
import { STOREFRONT_CATEGORIES, type StorefrontCategory } from "./storefrontCategories";

export const CATEGORY_IMAGE_SETTINGS_PREFIX = "category_image_";
export const CATEGORY_IMAGES_CACHE_TAG = "category-images";
export const CATEGORY_IMAGES_CACHE_TTL_SECONDS = 300;

/** Settings key used to store a single category's image override. */
export function categoryImageKey(slug: string) {
  return `${CATEGORY_IMAGE_SETTINGS_PREFIX}${slug}`;
}

/** Fetch all category image overrides from the DB settings table. */
export async function fetchCategoryImageOverrides(): Promise<Record<string, string>> {
  const all = await db.select().from(settings);
  const overrides: Record<string, string> = {};
  for (const row of all) {
    if (row.key.startsWith(CATEGORY_IMAGE_SETTINGS_PREFIX)) {
      const slug = row.key.slice(CATEGORY_IMAGE_SETTINGS_PREFIX.length);
      overrides[slug] = row.value;
    }
  }
  return overrides;
}

const getCachedCategoryImageOverrides = unstable_cache(
  async (): Promise<Record<string, string>> => {
    return fetchCategoryImageOverrides();
  },
  ["category-image-overrides"],
  { revalidate: CATEGORY_IMAGES_CACHE_TTL_SECONDS, tags: [CATEGORY_IMAGES_CACHE_TAG] }
);

export function getCategoryImageOverrides(): Promise<Record<string, string>> {
  return getCachedCategoryImageOverrides();
}

export function invalidateCategoryImagesCache(): void {
  revalidateTag(CATEGORY_IMAGES_CACHE_TAG, { expire: 0 });
}

/**
 * Return the storefront categories with per-category image overrides applied
 * from the DB. Falls back to the static image defined on each category.
 */
export async function getStorefrontCategories(): Promise<StorefrontCategory[]> {
  const overrides = await getCategoryImageOverrides();
  return STOREFRONT_CATEGORIES.map((category) => ({
    ...category,
    image: overrides[category.slug] ?? category.image,
  }));
}
