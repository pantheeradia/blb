import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/db/client";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  CATEGORY_IMAGE_SETTINGS_PREFIX,
  invalidateCategoryImagesCache,
} from "@/lib/categoryImages";

export async function GET() {
  const unauth = await requireAdmin();
  if (unauth) return unauth;

  const all = await db.select().from(settings);
  const overrides: Record<string, string> = {};
  for (const row of all) {
    if (row.key.startsWith(CATEGORY_IMAGE_SETTINGS_PREFIX)) {
      const slug = row.key.slice(CATEGORY_IMAGE_SETTINGS_PREFIX.length);
      overrides[slug] = row.value;
    }
  }
  return NextResponse.json(overrides);
}

export async function PATCH(req: NextRequest) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;

  try {
    const body = (await req.json()) as Record<string, string | null>;

    const now = new Date().toISOString();
    for (const [slug, value] of Object.entries(body)) {
      if (!/^[a-z0-9-]+$/.test(slug)) continue;

      if (value === null || value === "") {
        // Remove override → fall back to static image.
        await db
          .delete(settings)
          .where(eq(settings.key, `${CATEGORY_IMAGE_SETTINGS_PREFIX}${slug}`));
      } else {
        // Upsert the image override for this category.
        await db
          .insert(settings)
          .values({
            key: `${CATEGORY_IMAGE_SETTINGS_PREFIX}${slug}`,
            value,
            label: `Category image: ${slug}`,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: settings.key,
            set: { value, updatedAt: now },
          });
      }
    }

    invalidateCategoryImagesCache();
    revalidatePath("/shop");
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to save category images:", err);
    return NextResponse.json(
      { error: "Failed to save category images." },
      { status: 500 }
    );
  }
}
