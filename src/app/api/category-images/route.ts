import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { settings } from "@/db/schema";

export async function GET() {
  const all = await db.select().from(settings);
  const overrides: Record<string, string> = {};
  for (const row of all) {
    if (row.key.startsWith("category_image_")) {
      const slug = row.key.slice("category_image_".length);
      overrides[slug] = row.value;
    }
  }
  return NextResponse.json(overrides);
}
