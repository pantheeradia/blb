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
      <div className="p-8 max-w-5xl">
        <p className="text-gray-400">Loading…</p>
      </div>
    );
  }

  function currentImageFor(category: StorefrontCategory) {
    return overrides[category.slug] ?? category.image;
  }

  return (
    <div className="p-8 max-w-5xl space-y-8">
      <div>
        <h1 className="text-white text-2xl font-semibold">Category Images</h1>
        <p className="text-gray-500 text-sm mt-1">
          Upload or replace category images used in the Shop by Category section
          and navigation dropdowns. Leave blank to use the default static image.
        </p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded overflow-hidden">
        <table className="w-full text-sm">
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
                            className="w-full h-full object-cover"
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
                    <div className="w-20 h-12 bg-gray-800 overflow-hidden rounded flex-shrink-0 border border-gray-700">
                      {currentImage ? (
                        <Image
                          src={currentImage}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="40px"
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

function CategoryImageUploader({
  slug,
  currentImage,
  hasOverride,
}: {
  slug: string;
  currentImage: string | undefined;
  hasOverride: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    const file = files[0];
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      if (!data.url) throw new Error("No image URL returned");
      await saveOverride(data.url);
    } catch {
      setError("Image upload failed. Please try again.");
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
    await fetch("/api/admin/category-images", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [slug]: "" }),
    });
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="file"
        accept="image/*"
        disabled={uploading}
        onChange={(e) => handleFiles(e.target.files)}
        className="block w-full text-xs text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-amber-600 file:text-white hover:file:bg-amber-500 disabled:opacity-50 cursor-pointer"
      />
      {uploading && <span className="text-xs text-amber-400 animate-pulse">Uploading…</span>}
      {error && <span className="text-xs text-red-500">{error}</span>}
      {hasOverride && currentImage && (
        <button
          type="button"
          onClick={removeOverride}
          className="text-xs text-red-500 hover:text-red-400 underline disabled:opacity-50"
        >
          Remove
        </button>
      )}
    </div>
  );
}
