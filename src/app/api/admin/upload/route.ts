import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { put } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import crypto from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

type DetectedMedia = {
  ext: string;
  mime: string;
  kind: "image" | "video";
};

function detectMediaType(buf: Buffer): DetectedMedia | null {
  if (buf.length < 12) return null;

  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg", kind: "image" };
  }
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: "png", mime: "image/png", kind: "image" };
  }
  // WebP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp", kind: "image" };
  }
  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    return { ext: "gif", mime: "image/gif", kind: "image" };
  }
  // ISO Base Media (AVIF, MP4, MOV)
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") {
      return { ext: "avif", mime: "image/avif", kind: "image" };
    }
    if (brand === "qt  ") {
      return { ext: "mov", mime: "video/quicktime", kind: "video" };
    }
    return { ext: "mp4", mime: "video/mp4", kind: "video" };
  }
  // WebM / EBML
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return { ext: "webm", mime: "video/webm", kind: "video" };
  }

  return null;
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB

export async function POST(req: NextRequest) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;

  const contentType = req.headers.get("content-type") ?? "";

  // Support direct browser-to-Vercel-Blob client uploads (ideal for larger video files)
  if (contentType.includes("application/json")) {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        { error: "Blob storage token is not configured." },
        { status: 500 }
      );
    }
    try {
      const body = (await req.json()) as HandleUploadBody;
      const jsonResponse = await handleUpload({
        body,
        request: req,
        onBeforeGenerateToken: async () => ({
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "image/avif",
            "video/mp4",
            "video/webm",
            "video/quicktime",
          ],
          maximumSizeInBytes: MAX_VIDEO_BYTES,
          addRandomSuffix: true,
        }),
      });
      return NextResponse.json(jsonResponse);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Client upload failed.";
      return NextResponse.json({ error: message }, { status: 400 });
    }
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const rawFolder = formData.get("folder");
  const folder = rawFolder === "hero" ? "hero" : "products";

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = detectMediaType(buffer);
  if (!detected) {
    return NextResponse.json(
      {
        error:
          "Unsupported file format. Use JPEG, PNG, WebP, GIF, AVIF for images, or MP4, WebM, MOV for videos.",
      },
      { status: 400 }
    );
  }

  const maxSize = detected.kind === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxSize) {
    const maxMb = Math.round(maxSize / (1024 * 1024));
    return NextResponse.json(
      { error: `File too large. Max ${maxMb}MB for ${detected.kind}s.` },
      { status: 400 }
    );
  }

  const baseName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${detected.ext}`;
  const filename = `${folder}/${baseName}`;

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    // In local development (non-Vercel), fall back to saving under public/uploads/
    if (!process.env.VERCEL && process.env.NODE_ENV !== "production") {
      try {
        const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
        await mkdir(uploadDir, { recursive: true });
        await writeFile(path.join(uploadDir, baseName), buffer);
        return NextResponse.json({
          url: `/uploads/${folder}/${baseName}`,
          kind: detected.kind,
        });
      } catch (err) {
        console.error("Local file upload failed:", err);
      }
    }

    return NextResponse.json(
      { error: "Media storage is not configured. Set BLOB_READ_WRITE_TOKEN." },
      { status: 500 }
    );
  }

  try {
    const blob = await put(filename, buffer, {
      access: "public",
      contentType: detected.mime,
    });
    return NextResponse.json({ url: blob.url, kind: detected.kind });
  } catch (err) {
    console.error("Blob upload failed:", err);
    const message = err instanceof Error ? err.message : "Upload failed. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
