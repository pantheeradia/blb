import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/db/client";
import { settings } from "@/db/schema";
import {
  DEFAULT_HERO_VIDEO_POSTER,
  DEFAULT_HERO_VIDEO_URL,
  HERO_SETTINGS_KEY,
  fetchHeroConfigFromDb,
  invalidateHeroCache,
  parseHeroOverlay,
  type HeroConfig,
  type HeroImage,
} from "@/lib/hero";

export async function GET() {
  const unauth = await requireAdmin();
  if (unauth) return unauth;

  const config = await fetchHeroConfigFromDb();
  return NextResponse.json(config);
}

async function handleSave(req: NextRequest) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;

  try {
    const body = (await req.json()) as Partial<HeroConfig>;

    const videoUrl =
      typeof body.videoUrl === "string"
        ? body.videoUrl.trim()
        : DEFAULT_HERO_VIDEO_URL;

    const mobileVideoUrl =
      typeof body.mobileVideoUrl === "string" ? body.mobileVideoUrl.trim() : "";

    const videoPoster =
      typeof body.videoPoster === "string"
        ? body.videoPoster.trim()
        : DEFAULT_HERO_VIDEO_POSTER;

    const videoEnabled =
      typeof body.videoEnabled === "boolean" ? body.videoEnabled : true;
    const rawImages = Array.isArray(body.images) ? body.images : [];
    const images: HeroImage[] = rawImages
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
      }));

    const videoOverlay = parseHeroOverlay(body.videoOverlay);
    const videoPosition =
      typeof body.videoPosition === "number" && Number.isFinite(body.videoPosition)
        ? Math.max(0, Math.min(images.length, Math.trunc(body.videoPosition)))
        : 0;

    const hasActiveVideo = videoEnabled && videoUrl.length > 0;
    if (!hasActiveVideo && images.length === 0) {
      return NextResponse.json(
        {
          error:
            "At least one hero image or an enabled hero video with a valid URL is required.",
        },
        { status: 400 }
      );
    }

    const config: HeroConfig = {
      videoUrl,
      mobileVideoUrl,
      videoPoster,
      videoEnabled,
      videoPosition: Math.min(videoPosition, images.length),
      images,
      videoOverlay,
    };

    const now = new Date().toISOString();
    await db
      .insert(settings)
      .values({
        key: HERO_SETTINGS_KEY,
        value: JSON.stringify(config),
        label: "Homepage Hero Configuration",
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: settings.key,
        set: {
          value: JSON.stringify(config),
          updatedAt: now,
        },
      });

    invalidateHeroCache();
    revalidatePath("/");

    return NextResponse.json({ success: true, config });
  } catch (err) {
    console.error("Failed to save hero config:", err);
    return NextResponse.json(
      { error: "Failed to save hero configuration." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  return handleSave(req);
}

export async function PATCH(req: NextRequest) {
  return handleSave(req);
}
