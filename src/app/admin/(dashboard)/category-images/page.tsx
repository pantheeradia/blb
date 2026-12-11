"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { STOREFRONT_CATEGORIES } from "@/lib/storefrontCategories";
import { type StorefrontCategory } from "@/lib/storefrontCategories";

export default function CategoryImagesPage() {
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/category-images")
      .then((res) => res.ok ? res.json() : {})
      .then((data) => { setOverrides(data ?? {}); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl p-4 sm:p-6 lg:p-8">
        <p className="text-gray-400">Loading…</p>
      </div>
    );
  }

  function currentImageFor(category: StorefrontCategory) {
    return overrides[category.slug] ?? category.image;
  }

  return (
    <div className="max-w-5xl space-y-8 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-white text-2xl font-semibold">Category Images</h1>
        <p className="text-gray-500 text-sm mt-1">
          Upload or replace category images used in the Shop by Category section
          and navigation dropdowns. Uploaded files and image URLs are fitted to
          a 768x768 square without cropping. Leave blank to use the default static image.
        </p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded overflow-x-auto">
        <table className="admin-data-table w-full min-w-[700px] text-sm">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Category</th>
              <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Current Image</th>
              <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Replace Image</th>
              <th className="text-left text-gray-400 text-xs uppercase tracking-wider px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {STOREFRONT_CATEGORIES.map((category) => {
              const currentImage = currentImageFor(category);
              return (
                <tr key={category.slug} className="border-b border-gray-800">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-800 overflow-hidden rounded flex-shrink-0">
                        {category.image ? (
                          <Image
                            src={category.image}
                            alt=""
                            width={40}
                            height={40}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs">-</div>
                        )}
                      </div>
                      <div>
                        <p className="text-gray-200 font-medium">{category.name}</p>
                        <p className="text-gray-500 text-xs">{category.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="relative w-20 h-12 bg-gray-800 overflow-hidden rounded flex-shrink-0 border border-gray-700">
                      {currentImage ? (
                        <Image
                          src={currentImage}
                          alt=""
                          fill
                          className="object-contain"
                          sizes="80px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600 text-[10px]">—</div>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <CategoryImageUploader
                      slug={category.slug}
                      currentImage={currentImage}
                      hasOverride={Boolean(overrides[category.slug])}
                      onSaved={(url) =>
                        setOverrides((current) => ({ ...current, [category.slug]: url }))
                      }
                      onRemoved={() =>
                        setOverrides((current) => {
                          const next = { ...current };
                          delete next[category.slug];
                          return next;
                        })
                      }
                    />
                  </td>
                  <td className="px-5 py-3">
                    {overrides[category.slug] ? (
                      <span className="text-xs text-amber-400">Custom image</span>
                    ) : (
                      <span className="text-xs text-gray-500">Using default</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-4 pt-4 border-t border-gray-800">
        <p className="text-gray-500 text-xs">
          Changes are saved per-category and appear immediately in the Shop by
          Category section and navigation dropdowns.
        </p>
      </div>

      <div className="mt-6">
        <Link href="/admin/products" className="text-amber-400 hover:text-amber-300 text-sm underline">
          ← Back to Products
        </Link>
      </div>
    </div>
  );
}

// ── Per-category uploader ──────────────────────────────────────────────

const CATEGORY_IMAGE_SIZE = 768;

async function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(
        new Error(
          "Could not load that image URL. It must be public and allow cross-origin access.",
        ),
      );
    image.src = url;
  });
}

async function normalizeCategoryImage(file: File | string): Promise<File> {
  const image =
    typeof file === "string"
      ? await loadImageFromUrl(file)
      : await createImageBitmap(file);
  const isBitmap = image instanceof ImageBitmap;
  const imageWidth = isBitmap ? image.width : image.naturalWidth;
  const imageHeight = isBitmap ? image.height : image.naturalHeight;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = CATEGORY_IMAGE_SIZE;
    canvas.height = CATEGORY_IMAGE_SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare the category image.");

    context.fillStyle = "#eee3d2";
    context.fillRect(0, 0, CATEGORY_IMAGE_SIZE, CATEGORY_IMAGE_SIZE);

    const scale = Math.min(
      CATEGORY_IMAGE_SIZE / imageWidth,
      CATEGORY_IMAGE_SIZE / imageHeight,
    );
    const width = imageWidth * scale;
    const height = imageHeight * scale;
    context.drawImage(
      image,
      (CATEGORY_IMAGE_SIZE - width) / 2,
      (CATEGORY_IMAGE_SIZE - height) / 2,
      width,
      height,
    );

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error("Could not encode the category image."));
      }, "image/png");
    });

    return new File([blob], "category-image.png", { type: "image/png" });
  } finally {
    if (isBitmap) image.close();
  }
}

function CategoryImageUploader({
  slug,
  currentImage,
  hasOverride,
  onSaved,
  onRemoved,
}: {
  slug: string;
  currentImage: string | undefined;
  hasOverride: boolean;
  onSaved: (url: string) => void;
  onRemoved: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    await uploadImage(files[0]);
  }

  async function handleUrlUpload() {
    setError("");
    let url: URL;
    try {
      url = new URL(imageUrl.trim(), window.location.origin);
    } catch {
      setError("Enter a valid image URL.");
      return;
    }
    if (
      (url.protocol !== "https:" && url.protocol !== "http:") ||
      url.username ||
      url.password
    ) {
      setError("Enter a public HTTP or HTTPS image URL.");
      return;
    }
    if (await uploadImage(url.href)) setImageUrl("");
  }

  async function uploadImage(source: File | string): Promise<boolean> {
    setUploading(true);
    setError("");
    try {
      const normalizedFile = await normalizeCategoryImage(source);
      const fd = new FormData();
      fd.append("file", normalizedFile);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      if (!data.url) throw new Error("No image URL returned");
      await saveOverride(data.url);
      onSaved(data.url);
      return true;
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed. Please try again.",
      );
      return false;
    } finally {
      setUploading(false);
    }
  }

  async function saveOverride(url: string) {
    const res = await fetch("/api/admin/category-images", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [slug]: url }),
    });
    if (!res.ok) throw new Error("Save failed");
  }

  async function removeOverride() {
    setUploading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/category-images", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [slug]: "" }),
      });
      if (!res.ok) throw new Error("Could not remove the category image.");
      onRemoved();
    } catch (removeError) {
      setError(
        removeError instanceof Error
          ? removeError.message
          : "Could not remove the category image.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="min-w-52 space-y-2">
      <input
        type="file"
        accept="image/*"
        disabled={uploading}
        onChange={(e) => handleFiles(e.target.files)}
        className="block w-full text-xs text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-amber-600 file:text-white hover:file:bg-amber-500 disabled:opacity-50 cursor-pointer"
      />
      <div className="flex gap-2">
        <input
          type="url"
          value={imageUrl}
          disabled={uploading}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Paste an image URL"
          aria-label={`Image URL for ${slug}`}
          className="min-w-0 flex-1 rounded border border-gray-700 bg-gray-800 px-2 py-1 text-xs text-gray-200 placeholder:text-gray-500 disabled:opacity-50"
        />
        <button
          type="button"
          onClick={handleUrlUpload}
          disabled={uploading || !imageUrl.trim()}
          className="rounded bg-amber-600 px-2 py-1 text-xs font-medium text-white hover:bg-amber-500 disabled:opacity-50"
        >
          Upload URL
        </button>
      </div>
      {uploading && <span className="text-xs text-amber-400 animate-pulse">Uploading…</span>}
      {error && <span role="alert" className="block text-xs text-red-500">{error}</span>}
      {hasOverride && currentImage && (
        <button
          type="button"
          onClick={removeOverride}
          disabled={uploading}
          className="text-xs text-red-500 hover:text-red-400 underline disabled:opacity-50"
        >
          Remove
        </button>
      )}
    </div>
  );
}
