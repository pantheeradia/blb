export interface HeroOverlay {
  enabled: boolean;
  // Free-form text, one line per line break. Rendered as separate lines so
  // the heading/subheading/etc. split is entirely up to whoever edits it.
  text: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface HeroImage {
  src: string;
  // Optional separate image shown on mobile screens (under md breakpoint).
  // Falls back to `src` when not set.
  mobileSrc?: string;
  alt: string;
  // Optional text shown on top of THIS image only (left-aligned).
  // Each image/video can have its own text, or none at all.
  overlay?: HeroOverlay;
}

export interface HeroConfig {
  videoUrl: string;
  // Optional separate video for mobile screens (under md breakpoint).
  // Falls back to videoUrl when not set.
  mobileVideoUrl: string;
  videoPoster: string;
  videoEnabled: boolean;
  // Number of image slides that appear before the video slide.
  videoPosition: number;
  images: HeroImage[];
  // Optional text shown on top of the video slide only.
  videoOverlay?: HeroOverlay;
}

export const HERO_SETTINGS_KEY = "hero_config";
export const HERO_CACHE_TAG = "hero-config";

export const DEFAULT_HERO_VIDEO_URL = "/videos/file.mp4";
export const DEFAULT_HERO_VIDEO_POSTER = "/images/HB_03.webp";

// Disabled by default so slides render with no text unless one is set.
export const DEFAULT_HERO_OVERLAY: HeroOverlay = {
  enabled: false,
  text: "",
  ctaLabel: "",
  ctaHref: "",
};

export const DEFAULT_HERO_IMAGES: HeroImage[] = [
  { src: "/images/HB_03.webp", alt: "House Brew coffee and a traditional filter" },
  { src: "/images/DB_Beans_02.webp", alt: "Déjà Brew whole beans and freshly brewed coffee" },
  { src: "/images/DSC5479.webp", alt: "Bean Leaf Brew instant tea, coffee and matcha premixes" },
  { src: "/images/hero-image.jpeg", alt: "A barista at the Bean Leaf Brew roastery" },
];

export const DEFAULT_HERO_CONFIG: HeroConfig = {
  videoUrl: DEFAULT_HERO_VIDEO_URL,
  mobileVideoUrl: "",
  videoPoster: DEFAULT_HERO_VIDEO_POSTER,
  videoEnabled: true,
  videoPosition: 0,
  images: DEFAULT_HERO_IMAGES,
  videoOverlay: DEFAULT_HERO_OVERLAY,
};

export function inferVideoMimeType(url: string): string | undefined {
  const clean = url.split("?")[0]?.toLowerCase() ?? "";
  if (clean.endsWith(".webm")) return "video/webm";
  if (clean.endsWith(".mov")) return "video/quicktime";
  if (clean.endsWith(".mp4") || clean.endsWith(".m4v")) return "video/mp4";
  return undefined;
}

/** Split overlay text into its non-empty lines, in order. */
export function heroOverlayLines(overlay: HeroOverlay): string[] {
  return overlay.text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/** Parse and sanitize a (possibly partial/untrusted) hero overlay payload. */
export function parseHeroOverlay(raw: unknown): HeroOverlay {
  if (!raw || typeof raw !== "object") return DEFAULT_HERO_OVERLAY;
  const value = raw as Partial<HeroOverlay> & {
    // Accept the old multi-field shape too, so previously saved configs
    // still show something instead of going blank.
    eyebrow?: string;
    heading?: string;
    subheading?: string;
  };
  const text =
    typeof value.text === "string"
      ? value.text
      : [value.eyebrow, value.heading, value.subheading]
          .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
          .join("\n");
  return {
    enabled: typeof value.enabled === "boolean" ? value.enabled : false,
    text,
    ctaLabel: typeof value.ctaLabel === "string" ? value.ctaLabel.trim() : "",
    ctaHref: typeof value.ctaHref === "string" ? value.ctaHref.trim() : "",
  };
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

    const mobileVideoUrl =
      typeof parsed.mobileVideoUrl === "string"
        ? parsed.mobileVideoUrl.trim()
        : "";

    const videoPoster =
      typeof parsed.videoPoster === "string"
        ? parsed.videoPoster.trim()
        : DEFAULT_HERO_VIDEO_POSTER;

    const videoEnabled =
      typeof parsed.videoEnabled === "boolean" ? parsed.videoEnabled : true;
    const videoPosition =
      typeof parsed.videoPosition === "number" && Number.isFinite(parsed.videoPosition)
        ? Math.max(0, Math.trunc(parsed.videoPosition))
        : 0;

    const videoOverlay = parseHeroOverlay(parsed.videoOverlay);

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
            mobileSrc:
              typeof item.mobileSrc === "string" && item.mobileSrc.trim().length > 0
                ? item.mobileSrc.trim()
                : undefined,
            alt:
              typeof item.alt === "string" && item.alt.trim().length > 0
                ? item.alt.trim()
                : `Bean Leaf Brew hero slide ${idx + 1}`,
            overlay: parseHeroOverlay(item.overlay),
          }))
      : DEFAULT_HERO_IMAGES;

    const hasActiveVideo = videoEnabled && videoUrl.length > 0;
    if (!hasActiveVideo && images.length === 0) {
      return {
        videoUrl: videoUrl || DEFAULT_HERO_VIDEO_URL,
        mobileVideoUrl,
        videoPoster: videoPoster || DEFAULT_HERO_VIDEO_POSTER,
        videoEnabled,
        videoPosition: 0,
        images: DEFAULT_HERO_IMAGES,
        videoOverlay,
      };
    }

    return {
      videoUrl,
      mobileVideoUrl,
      videoPoster,
      videoEnabled,
      videoPosition: Math.min(videoPosition, images.length),
      images,
      videoOverlay,
    };
  } catch {
    return DEFAULT_HERO_CONFIG;
  }
}
