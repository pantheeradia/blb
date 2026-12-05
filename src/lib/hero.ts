import { db } from "@/db/client";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidateTag, unstable_cache } from "next/cache";
import {
  DEFAULT_HERO_CONFIG,
  DEFAULT_HERO_IMAGES,
  DEFAULT_HERO_OVERLAY,
  DEFAULT_HERO_VIDEO_POSTER,
  DEFAULT_HERO_VIDEO_URL,
  HERO_CACHE_TAG,
  HERO_SETTINGS_KEY,
  heroOverlayLines,
  inferVideoMimeType,
  parseHeroConfig,
  parseHeroOverlay,
  type HeroConfig,
  type HeroImage,
  type HeroOverlay,
} from "./heroConfig";

const HERO_CACHE_TTL_SECONDS = 300;

export async function fetchHeroConfigFromDb(): Promise<HeroConfig> {
  const rows = await db
    .select()
    .from(settings)
    .where(eq(settings.key, HERO_SETTINGS_KEY))
    .limit(1);
  return parseHeroConfig(rows[0]?.value);
}

const getCachedHeroConfig = unstable_cache(
  async (): Promise<HeroConfig> => {
    return fetchHeroConfigFromDb();
  },
  ["homepage-hero-config"],
  { revalidate: HERO_CACHE_TTL_SECONDS, tags: [HERO_CACHE_TAG] }
);

export function getHeroConfig(): Promise<HeroConfig> {
  return getCachedHeroConfig();
}

export function invalidateHeroCache(): void {
  revalidateTag(HERO_CACHE_TAG, { expire: 0 });
}

export {
  DEFAULT_HERO_CONFIG,
  DEFAULT_HERO_IMAGES,
  DEFAULT_HERO_OVERLAY,
  DEFAULT_HERO_VIDEO_POSTER,
  DEFAULT_HERO_VIDEO_URL,
  HERO_CACHE_TAG,
  HERO_SETTINGS_KEY,
  heroOverlayLines,
  inferVideoMimeType,
  parseHeroConfig,
  parseHeroOverlay,
  type HeroConfig,
  type HeroImage,
  type HeroOverlay,
};
