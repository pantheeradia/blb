export interface HeroImage {
  src: string;
  alt: string;
}

export interface HeroConfig {
  videoUrl: string;
  videoPoster: string;
  videoEnabled: boolean;
  images: HeroImage[];
}

export const HERO_SETTINGS_KEY = "hero_config";
export const HERO_CACHE_TAG = "hero-config";

export const DEFAULT_HERO_VIDEO_URL = "/videos/file.mp4";
export const DEFAULT_HERO_VIDEO_POSTER = "/images/HB_03.webp";

export const DEFAULT_HERO_IMAGES: HeroImage[] = [
  { src: "/images/HB_03.webp", alt: "House Brew coffee and a traditional filter" },
  { src: "/images/DB_Beans_02.webp", alt: "Déjà Brew whole beans and freshly brewed coffee" },
  { src: "/images/DSC5479.webp", alt: "Bean Leaf Brew instant tea, coffee and matcha premixes" },
  { src: "/images/hero-image.jpeg", alt: "A barista at the Bean Leaf Brew roastery" },
];

export const DEFAULT_HERO_CONFIG: HeroConfig = {
  videoUrl: DEFAULT_HERO_VIDEO_URL,
  videoPoster: DEFAULT_HERO_VIDEO_POSTER,
  videoEnabled: true,
  images: DEFAULT_HERO_IMAGES,
};

export function inferVideoMimeType(url: string): string | undefined {
  const clean = url.split("?")[0]?.toLowerCase() ?? "";
  if (clean.endsWith(".webm")) return "video/webm";
  if (clean.endsWith(".mov")) return "video/quicktime";
  if (clean.endsWith(".mp4") || clean.endsWith(".m4v")) return "video/mp4";
  return undefined;
}

export function parseHeroConfig(raw: string | null | undefined): HeroConfig {
  if (!raw) return DEFAULT_HERO_CONFIG;
  try {
    const parsed = JSON.parse(raw) as Partial<HeroConfig>;
    if (!parsed || typeof parsed !== "object") return DEFAULT_HERO_CONFIG;

    const videoUrl =
      typeof parsed.videoUrl === "string"
        ? parsed.videoUrl.trim()
        : DEFAULT_HERO_VIDEO_URL;

    const videoPoster =
      typeof parsed.videoPoster === "string"
        ? parsed.videoPoster.trim()
        : DEFAULT_HERO_VIDEO_POSTER;

    const videoEnabled =
      typeof parsed.videoEnabled === "boolean" ? parsed.videoEnabled : true;

    const images: HeroImage[] = Array.isArray(parsed.images)
      ? parsed.images
          .filter(
            (item): item is HeroImage =>
              Boolean(item) &&
              typeof item === "object" &&
              typeof item.src === "string" &&
              item.src.trim().length > 0
          )
          .map((item, idx) => ({
            src: item.src.trim(),
            alt:
              typeof item.alt === "string" && item.alt.trim().length > 0
                ? item.alt.trim()
                : `Bean Leaf Brew hero slide ${idx + 1}`,
          }))
      : DEFAULT_HERO_IMAGES;

    const hasActiveVideo = videoEnabled && videoUrl.length > 0;
    if (!hasActiveVideo && images.length === 0) {
      return {
        videoUrl: videoUrl || DEFAULT_HERO_VIDEO_URL,
        videoPoster: videoPoster || DEFAULT_HERO_VIDEO_POSTER,
        videoEnabled,
        images: DEFAULT_HERO_IMAGES,
      };
    }

    return {
      videoUrl,
      videoPoster,
      videoEnabled,
      images,
    };
  } catch {
    return DEFAULT_HERO_CONFIG;
  }
}
