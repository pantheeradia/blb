"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { LoadingImage } from "@/components/LoadingImage";
import {
  DEFAULT_HERO_CONFIG,
  DEFAULT_HERO_IMAGES,
  DEFAULT_HERO_OVERLAY,
  DEFAULT_HERO_VIDEO_POSTER,
  DEFAULT_HERO_VIDEO_URL,
  inferVideoMimeType,
  type HeroConfig,
  type HeroImage,
  type HeroOverlay,
} from "@/lib/heroConfig";

const CLIENT_UPLOAD_THRESHOLD = 4 * 1024 * 1024; // 4MB

export function HeroMediaManager({ initialConfig }: { initialConfig: HeroConfig }) {
  const router = useRouter();
  const [savedConfig, setSavedConfig] = useState<HeroConfig>(initialConfig);
  const [config, setConfig] = useState<HeroConfig>(initialConfig);

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState("");

  // Upload states
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState<number | null>(null);
  const [uploadingMobileVideo, setUploadingMobileVideo] = useState(false);
  const [mobileVideoUploadProgress, setMobileVideoUploadProgress] = useState<number | null>(null);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [replacingIndex, setReplacingIndex] = useState<number | null>(null);
  const [replacingMobileIndex, setReplacingMobileIndex] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState("");

  // Add image by URL state
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageAlt, setNewImageAlt] = useState("");
  const [showAddUrl, setShowAddUrl] = useState(false);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const mobileVideoInputRef = useRef<HTMLInputElement>(null);
  const posterInputRef = useRef<HTMLInputElement>(null);
  const addImagesInputRef = useRef<HTMLInputElement>(null);
  const replaceImageInputRef = useRef<HTMLInputElement>(null);
  const replaceMobileImageInputRef = useRef<HTMLInputElement>(null);

  const hasChanges = JSON.stringify(config) !== JSON.stringify(savedConfig);

  async function uploadFile(
    file: File,
    onProgress?: (pct: number) => void
  ): Promise<string> {
    // For larger files (> 4MB, e.g. videos), try direct browser-to-Blob upload first
    if (file.size > CLIENT_UPLOAD_THRESHOLD) {
      try {
        const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const blob = await upload(`hero/${Date.now()}-${cleanName}`, file, {
          access: "public",
          handleUploadUrl: "/api/admin/upload",
          multipart: file.size > 5 * 1024 * 1024,
          onUploadProgress: ({ percentage }) => {
            onProgress?.(Math.round(percentage));
          },
        });
        return blob.url;
      } catch {
        // Fall through to server FormData upload (e.g., local development fallback)
      }
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "hero");
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: fd,
    });
    const data = (await res.json().catch(() => ({}))) as {
      url?: string;
      error?: string;
    };
    if (!res.ok || !data.url) {
      throw new Error(data.error ?? "Upload failed. Please try again.");
    }
    return data.url;
  }

  async function handleVideoFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    setVideoUploadProgress(0);
    setUploadError("");
    try {
      const url = await uploadFile(file, (pct) => setVideoUploadProgress(pct));
      setConfig((prev) => ({
        ...prev,
        videoUrl: url,
        videoEnabled: true,
      }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload video."
      );
    } finally {
      setUploadingVideo(false);
      setVideoUploadProgress(null);
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  }

  async function handleMobileVideoFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploadingMobileVideo(true);
    setMobileVideoUploadProgress(0);
    setUploadError("");
    try {
      const url = await uploadFile(file, (pct) =>
        setMobileVideoUploadProgress(pct)
      );
      setConfig((prev) => ({
        ...prev,
        mobileVideoUrl: url,
        videoEnabled: true,
      }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload mobile video."
      );
    } finally {
      setUploadingMobileVideo(false);
      setMobileVideoUploadProgress(null);
      if (mobileVideoInputRef.current) mobileVideoInputRef.current.value = "";
    }
  }

  async function handlePosterFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploadingPoster(true);
    setUploadError("");
    try {
      const url = await uploadFile(file);
      setConfig((prev) => ({
        ...prev,
        videoPoster: url,
      }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload poster image."
      );
    } finally {
      setUploadingPoster(false);
      if (posterInputRef.current) posterInputRef.current.value = "";
    }
  }

  async function handleAddImageFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    setUploadError("");
    const uploaded: HeroImage[] = [];
    try {
      for (const file of Array.from(files)) {
        const url = await uploadFile(file);
        const defaultAlt = file.name
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .trim();
        uploaded.push({
          src: url,
          alt: defaultAlt || "Bean Leaf Brew hero image",
        });
      }
      if (uploaded.length > 0) {
        setConfig((prev) => ({
          ...prev,
          images: [...prev.images, ...uploaded],
        }));
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload image(s)."
      );
    } finally {
      setUploadingImages(false);
      if (addImagesInputRef.current) addImagesInputRef.current.value = "";
    }
  }

  async function handleReplaceImageFile(files: FileList | null) {
    const file = files?.[0];
    if (!file || replacingIndex === null) return;
    const targetIdx = replacingIndex;
    setUploadingImages(true);
    setUploadError("");
    try {
      const url = await uploadFile(file);
      setConfig((prev) => ({
        ...prev,
        images: prev.images.map((img, i) =>
          i === targetIdx ? { ...img, src: url } : img
        ),
      }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to replace image."
      );
    } finally {
      setUploadingImages(false);
      setReplacingIndex(null);
      if (replaceImageInputRef.current) replaceImageInputRef.current.value = "";
    }
  }

  async function handleReplaceMobileImageFile(files: FileList | null) {
    const file = files?.[0];
    if (!file || replacingMobileIndex === null) return;
    const targetIdx = replacingMobileIndex;
    setUploadingImages(true);
    setUploadError("");
    try {
      const url = await uploadFile(file);
      setConfig((prev) => ({
        ...prev,
        images: prev.images.map((img, i) =>
          i === targetIdx ? { ...img, mobileSrc: url } : img
        ),
      }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to replace mobile image."
      );
    } finally {
      setUploadingImages(false);
      setReplacingMobileIndex(null);
      if (replaceMobileImageInputRef.current) {
        replaceMobileImageInputRef.current.value = "";
      }
    }
  }

  function addImageByUrl() {
    const trimmedUrl = newImageUrl.trim();
    if (!trimmedUrl) {
      setUploadError("Please enter an image URL or path.");
      return;
    }
    const trimmedAlt =
      newImageAlt.trim() ||
      `Bean Leaf Brew hero slide ${config.images.length + 1}`;
    setConfig((prev) => ({
      ...prev,
      images: [...prev.images, { src: trimmedUrl, alt: trimmedAlt }],
    }));
    setNewImageUrl("");
    setNewImageAlt("");
    setShowAddUrl(false);
    setUploadError("");
  }

  function updateImage(index: number, field: keyof HeroImage, value: string) {
    setConfig((prev) => ({
      ...prev,
      images: prev.images.map((img, i) =>
        i === index ? { ...img, [field]: value } : img
      ),
    }));
  }

  function updateImageOverlay(
    index: number,
    field: keyof HeroOverlay,
    value: string | boolean
  ) {
    setConfig((prev) => ({
      ...prev,
      images: prev.images.map((img, i) =>
        i === index
          ? { ...img, overlay: { ...(img.overlay ?? DEFAULT_HERO_OVERLAY), [field]: value } }
          : img
      ),
    }));
  }

  function removeImage(index: number) {
    setConfig((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  }

  function moveImage(from: number, to: number) {
    if (to < 0 || to >= config.images.length) return;
    setConfig((prev) => {
      const next = [...prev.images];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return { ...prev, images: next };
    });
  }

  async function saveConfig(nextConfig: HeroConfig = config) {
    if (saving) return;
    setError("");
    setSavedSuccess(false);

    const hasActiveVideo =
      nextConfig.videoEnabled && nextConfig.videoUrl.trim().length > 0;
    const validImages = nextConfig.images.filter(
      (img) => img.src.trim().length > 0
    );

    if (!hasActiveVideo && validImages.length === 0) {
      setError(
        "At least one hero image or an enabled hero video with a URL is required."
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...nextConfig,
          images: validImages,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        config?: HeroConfig;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to save hero configuration.");
      }
      const updated = data.config ?? nextConfig;
      setSavedConfig(updated);
      setConfig(updated);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save hero settings. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full bg-gray-800 border border-gray-700 text-gray-200 text-sm px-3 py-2 rounded focus:outline-none focus:border-amber-500";
  const labelCls =
    "block text-gray-400 text-xs uppercase tracking-wider mb-1";

  const activePoster =
    config.videoPoster.trim() ||
    config.images[0]?.src ||
    DEFAULT_HERO_VIDEO_POSTER;
  const videoMime = inferVideoMimeType(config.videoUrl);

  return (
    <div className="space-y-8" aria-busy={saving}>
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gray-900 border border-gray-800 rounded p-4">
        <div className="flex items-center gap-3">
          <span
            className={`inline-block w-2.5 h-2.5 rounded-full ${
              hasChanges ? "bg-amber-400 animate-pulse" : "bg-green-500"
            }`}
          />
          <p className="text-sm text-gray-300">
            {hasChanges
              ? "You have unsaved changes to the homepage hero."
              : "Homepage hero is up to date."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {hasChanges && (
            <button
              type="button"
              onClick={() => {
                setConfig(savedConfig);
                setError("");
                setUploadError("");
              }}
              disabled={saving}
              className="text-xs text-gray-400 hover:text-white px-3 py-2 border border-gray-700 rounded transition-colors"
            >
              Discard Changes
            </button>
          )}
          <button
            type="button"
            onClick={() => setConfig(DEFAULT_HERO_CONFIG)}
            disabled={saving}
            className="text-xs text-gray-300 hover:text-white px-3 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded transition-colors"
          >
            Reset All to Defaults
          </button>
          <button
            type="button"
            onClick={() => saveConfig(config)}
            disabled={saving}
            className="bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium px-5 py-2 rounded disabled:opacity-60 transition-colors"
          >
            {saving
              ? "Saving..."
              : savedSuccess
                ? "Saved ✓"
                : "Save Hero Changes"}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="bg-red-950/60 border border-red-800 text-red-300 text-sm px-4 py-3 rounded"
        >
          {error}
        </div>
      )}

      {uploadError && (
        <div
          role="alert"
          className="bg-red-950/60 border border-red-800 text-red-300 text-sm px-4 py-3 rounded"
        >
          {uploadError}
        </div>
      )}

      {savedSuccess && (
        <div
          role="status"
          className="bg-green-950/60 border border-green-800 text-green-300 text-sm px-4 py-3 rounded"
        >
          Hero images and video saved! The homepage has been updated.
        </div>
      )}

      {/* 1. Hero Video Section */}
      <div className="bg-gray-900 border border-gray-800 rounded p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-4">
          <div>
            <h2 className="text-white text-lg font-semibold">Hero Video</h2>
            <p className="text-gray-500 text-xs mt-0.5">
              Position this video among the hero images using the controls below.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={config.videoEnabled}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    videoEnabled: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded accent-amber-500"
              />
              <span className="text-gray-200 text-sm font-medium">
                Show video slide on homepage
              </span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!config.videoEnabled || (config.videoPosition ?? 0) <= 0}
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    videoPosition: Math.max(0, (prev.videoPosition ?? 0) - 1),
                  }))
                }
                className="text-xs bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-gray-300 border border-gray-700 px-2 py-1 rounded"
              >
                ← Move video earlier
              </button>
              <span className="text-xs text-gray-400 whitespace-nowrap">
                Position {(config.videoPosition ?? 0) + 1} of {config.images.length + 1}
              </span>
              <button
                type="button"
                disabled={!config.videoEnabled || (config.videoPosition ?? 0) >= config.images.length}
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    videoPosition: Math.min(prev.images.length, (prev.videoPosition ?? 0) + 1),
                  }))
                }
                className="text-xs bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-gray-300 border border-gray-700 px-2 py-1 rounded"
              >
                Move video later →
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                setConfig((prev) => ({
                  ...prev,
                  videoUrl: DEFAULT_HERO_VIDEO_URL,
                  mobileVideoUrl: "",
                  videoPoster: DEFAULT_HERO_VIDEO_POSTER,
                  videoEnabled: true,
                  videoPosition: 0,
                }))
              }
              className="text-xs text-gray-400 hover:text-amber-400 underline"
            >
              Reset default video
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 items-start">
          {/* Video Preview */}
          <div className="space-y-2">
            <p className={labelCls}>Video Preview</p>
            <div className="relative aspect-video w-full overflow-hidden rounded border border-gray-800 bg-black">
              {config.videoUrl.trim() ? (
                <video
                  key={config.videoUrl}
                  poster={activePoster}
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                >
                  <source src={config.videoUrl.trim()} type={videoMime} />
                </video>
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-600 text-xs">
                  No video URL configured
                </div>
              )}
              {!config.videoEnabled && (
                <span className="absolute top-2 left-2 bg-gray-900/90 border border-gray-700 text-gray-400 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded">
                  Disabled on Homepage
                </span>
              )}
            </div>
          </div>

          {/* Video Controls */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="hero-video-url" className={labelCls + " mb-0"}>
                  Video Source URL or Path
                </label>
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  disabled={uploadingVideo}
                  className="text-xs bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 px-3 py-1 rounded transition-colors disabled:opacity-50"
                >
                  {uploadingVideo
                    ? videoUploadProgress !== null && videoUploadProgress > 0
                      ? `Uploading (${videoUploadProgress}%)...`
                      : "Uploading video..."
                    : "Upload Video File"}
                </button>
              </div>
              <input
                id="hero-video-url"
                className={inputCls}
                value={config.videoUrl}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, videoUrl: e.target.value }))
                }
                placeholder="/videos/file.mp4 or https://..."
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                className="hidden"
                onChange={(e) => handleVideoFile(e.target.files)}
              />
              <p className="text-gray-500 text-xs mt-1">
                Supports MP4, WebM, or MOV (up to 50MB), or paste a path/URL directly.
              </p>
            </div>

            <div className="rounded border border-gray-800 bg-gray-950/40 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label
                    htmlFor="hero-mobile-video-url"
                    className={labelCls + " mb-0"}
                  >
                    Mobile Video URL or Path (Optional)
                  </label>
                  <p className="text-gray-500 text-[11px] mt-0.5">
                    Shown on phones below 768px. Recommended 4:3 (e.g. 1080×810 or 1080×1080). Leave empty to use the desktop video.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {config.mobileVideoUrl?.trim() && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({ ...prev, mobileVideoUrl: "" }))
                      }
                      disabled={uploadingMobileVideo}
                      className="text-xs text-red-400 hover:text-red-300 border border-red-900/60 hover:bg-red-950/40 px-3 py-1 rounded transition-colors disabled:opacity-50"
                    >
                      Remove
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => mobileVideoInputRef.current?.click()}
                    disabled={uploadingMobileVideo}
                    className="text-xs bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 px-3 py-1 rounded transition-colors disabled:opacity-50"
                  >
                    {uploadingMobileVideo
                      ? mobileVideoUploadProgress !== null && mobileVideoUploadProgress > 0
                        ? `Uploading (${mobileVideoUploadProgress}%)...`
                        : "Uploading video..."
                      : "Upload Mobile Video"}
                  </button>
                </div>
              </div>
              <input
                id="hero-mobile-video-url"
                className={inputCls}
                value={config.mobileVideoUrl ?? ""}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    mobileVideoUrl: e.target.value,
                  }))
                }
                placeholder="/videos/mobile-hero.mp4 or https://..."
              />
              <input
                ref={mobileVideoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                className="hidden"
                onChange={(e) => handleMobileVideoFile(e.target.files)}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="hero-video-poster" className={labelCls + " mb-0"}>
                  Video Poster / Thumbnail Image (Optional)
                </label>
                <button
                  type="button"
                  onClick={() => posterInputRef.current?.click()}
                  disabled={uploadingPoster}
                  className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 px-3 py-1 rounded transition-colors disabled:opacity-50"
                >
                  {uploadingPoster ? "Uploading..." : "Upload Poster Image"}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-9 rounded overflow-hidden border border-gray-700 bg-gray-800 shrink-0">
                  <LoadingImage
                    src={activePoster}
                    alt="Video poster preview"
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <input
                  id="hero-video-poster"
                  className={inputCls}
                  value={config.videoPoster}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      videoPoster: e.target.value,
                    }))
                  }
                  placeholder="Defaults to first hero image (/images/HB_03.webp)"
                />
              </div>
              <input
                ref={posterInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="hidden"
                onChange={(e) => handlePosterFile(e.target.files)}
              />
            </div>

            {/* Optional text overlay shown only on this video slide */}
            <div className="border-t border-gray-800 pt-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-gray-300 text-xs font-semibold uppercase tracking-wider">
                  Text on this slide (optional)
                </p>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={config.videoOverlay?.enabled ?? false}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        videoOverlay: {
                          ...(prev.videoOverlay ?? DEFAULT_HERO_OVERLAY),
                          enabled: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 rounded accent-amber-500"
                  />
                  <span className="text-gray-200 text-xs">Show text on video</span>
                </label>
              </div>
              <textarea
                className={inputCls + " min-h-24 resize-y"}
                value={config.videoOverlay?.text ?? ""}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    videoOverlay: { ...(prev.videoOverlay ?? DEFAULT_HERO_OVERLAY), text: e.target.value },
                  }))
                }
                placeholder={"Type the text for this slide.\nEach line you press Enter on becomes its own line on the hero."}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                <input
                  className={inputCls}
                  value={config.videoOverlay?.ctaLabel ?? ""}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      videoOverlay: { ...(prev.videoOverlay ?? DEFAULT_HERO_OVERLAY), ctaLabel: e.target.value },
                    }))
                  }
                  placeholder="Button label (optional)"
                />
                <input
                  className={inputCls}
                  value={config.videoOverlay?.ctaHref ?? ""}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      videoOverlay: { ...(prev.videoOverlay ?? DEFAULT_HERO_OVERLAY), ctaHref: e.target.value },
                    }))
                  }
                  placeholder="Button link (optional)"
                />
              </div>
              <p className="text-gray-500 text-[11px] mt-2">
                Write one or more lines of text; each line break shows as a
                new line on the hero. Leave blank and text won&apos;t show.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Hero Images Section */}
      <div className="bg-gray-900 border border-gray-800 rounded p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
          <div>
            <h2 className="text-white text-lg font-semibold">
              Hero Carousel Images ({config.images.length})
            </h2>
            <p className="text-gray-500 text-xs mt-0.5">
              Add, replace, reorder, or remove the images shown in the homepage hero slideshow.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setConfig((prev) => ({
                  ...prev,
                  images: DEFAULT_HERO_IMAGES,
                }))
              }
              className="text-xs text-gray-400 hover:text-amber-400 underline mr-2"
            >
              Reset default images
            </button>
            <button
              type="button"
              onClick={() => setShowAddUrl((v) => !v)}
              className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 px-3 py-2 rounded transition-colors"
            >
              + Add by URL
            </button>
            <button
              type="button"
              onClick={() => addImagesInputRef.current?.click()}
              disabled={uploadingImages}
              className="text-xs bg-amber-600 hover:bg-amber-500 text-white font-semibold uppercase tracking-wider px-4 py-2 rounded transition-colors disabled:opacity-50"
            >
              {uploadingImages ? "Uploading..." : "+ Upload Image(s)"}
            </button>
          </div>
        </div>

        {/* Hidden file inputs for adding and replacing images */}
        <input
          ref={addImagesInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          multiple
          className="hidden"
          onChange={(e) => handleAddImageFiles(e.target.files)}
        />
        <input
          ref={replaceImageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => handleReplaceImageFile(e.target.files)}
        />
        <input
          ref={replaceMobileImageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => handleReplaceMobileImageFile(e.target.files)}
        />

        {/* Optional Add by URL inline panel */}
        {showAddUrl && (
          <div className="bg-gray-950/70 border border-gray-800 rounded p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Add Hero Image by URL or Local Path
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Image URL or Path *</label>
                <input
                  className={inputCls}
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="/images/HB_03.webp or https://..."
                />
              </div>
              <div>
                <label className={labelCls}>Alt Text (Description)</label>
                <input
                  className={inputCls}
                  value={newImageAlt}
                  onChange={(e) => setNewImageAlt(e.target.value)}
                  placeholder="Describe the image for screen readers & SEO"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAddUrl(false);
                  setNewImageUrl("");
                  setNewImageAlt("");
                }}
                className="text-xs text-gray-400 hover:text-white px-3 py-1.5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={addImageByUrl}
                className="text-xs bg-amber-600 hover:bg-amber-500 text-white font-medium px-4 py-1.5 rounded"
              >
                Add Slide
              </button>
            </div>
          </div>
        )}

        {/* Images List */}
        {config.images.length === 0 ? (
          <div className="border border-dashed border-gray-800 rounded p-10 text-center space-y-3">
            <p className="text-gray-400 text-sm">
              No hero images configured.
            </p>
            <button
              type="button"
              onClick={() => addImagesInputRef.current?.click()}
              className="text-xs bg-amber-600 hover:bg-amber-500 text-white font-medium px-4 py-2 rounded"
            >
              + Upload Hero Image
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {config.images.map((image, index) => {
              const slideNum =
                config.videoEnabled && config.videoUrl.trim()
                  ? index + 2
                  : index + 1;
              return (
                <div
                  key={`${image.src}-${index}`}
                  className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4 bg-gray-950/50 border border-gray-800 rounded p-4 items-center"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded border border-gray-800 bg-gray-900">
                    {image.src.trim() ? (
                      <LoadingImage
                        src={image.src}
                        alt={image.alt || `Hero image ${index + 1}`}
                        fill
                        sizes="220px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-600 text-xs">
                        No image
                      </div>
                    )}
                    <span className="absolute top-2 left-2 bg-gray-900/90 border border-gray-700 text-gray-200 text-[10px] font-semibold px-2 py-0.5 rounded">
                      Slide #{slideNum} (Image {index + 1})
                    </span>
                  </div>

                  {/* Fields & Actions */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveImage(index, index - 1)}
                          disabled={index === 0}
                          className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 px-2.5 py-1 rounded disabled:opacity-40"
                          title="Move earlier in slideshow"
                        >
                          ↑ Move Up
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(index, index + 1)}
                          disabled={index === config.images.length - 1}
                          className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 px-2.5 py-1 rounded disabled:opacity-40"
                          title="Move later in slideshow"
                        >
                          ↓ Move Down
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReplacingIndex(index);
                            replaceImageInputRef.current?.click();
                          }}
                          disabled={uploadingImages}
                          className="text-xs bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 px-3 py-1 rounded transition-colors disabled:opacity-50"
                        >
                          {uploadingImages && replacingIndex === index
                            ? "Replacing..."
                            : "Replace Image"}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="text-xs text-red-400 hover:text-red-300 border border-red-900/60 hover:bg-red-950/40 px-3 py-1 rounded transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>Image URL or Path</label>
                        <input
                          className={inputCls}
                          value={image.src}
                          onChange={(e) =>
                            updateImage(index, "src", e.target.value)
                          }
                          placeholder="/images/HB_03.webp or https://..."
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Alt Text (Accessibility & SEO)</label>
                        <input
                          className={inputCls}
                          value={image.alt}
                          onChange={(e) =>
                            updateImage(index, "alt", e.target.value)
                          }
                          placeholder="Description of the hero image"
                        />
                      </div>
                    </div>

                    {/* Optional mobile-specific image */}
                    <div className="rounded border border-gray-800 bg-gray-900/50 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div>
                          <p className="text-gray-300 text-xs font-semibold uppercase tracking-wider">
                            Mobile Image (optional)
                          </p>
                          <p className="text-gray-500 text-[11px] mt-0.5">
                            Shown on phones below 768px. Recommended ratio 4:3. Leave empty to use the desktop image.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setReplacingMobileIndex(index);
                              replaceMobileImageInputRef.current?.click();
                            }}
                            disabled={uploadingImages}
                            className="text-xs bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 px-3 py-1 rounded transition-colors disabled:opacity-50"
                          >
                            {uploadingImages && replacingMobileIndex === index
                              ? "Uploading..."
                              : image.mobileSrc?.trim()
                                ? "Replace Mobile Image"
                                : "Upload Mobile Image"}
                          </button>
                          {image.mobileSrc?.trim() && (
                            <button
                              type="button"
                              onClick={() => updateImage(index, "mobileSrc", "")}
                              className="text-xs text-red-400 hover:text-red-300 border border-red-900/60 hover:bg-red-950/40 px-3 py-1 rounded transition-colors"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-3 items-start">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded border border-gray-800 bg-gray-900">
                          {image.mobileSrc?.trim() ? (
                            <LoadingImage
                              src={image.mobileSrc}
                              alt={`${image.alt || `Hero image ${index + 1}`} (mobile)`}
                              fill
                              sizes="160px"
                              className="object-contain"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center px-3 text-center text-gray-600 text-[11px]">
                              Using desktop image
                            </div>
                          )}
                        </div>
                        <div>
                          <label className={labelCls}>Mobile Image URL or Path</label>
                          <input
                            className={inputCls}
                            value={image.mobileSrc ?? ""}
                            onChange={(e) =>
                              updateImage(index, "mobileSrc", e.target.value)
                            }
                            placeholder="/images/mobile-hero.webp or https://..."
                          />
                        </div>
                      </div>
                    </div>

                    {/* Optional text overlay shown only on this image */}
                    <div className="border-t border-gray-800 pt-3">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-gray-300 text-xs font-semibold uppercase tracking-wider">
                          Text on this slide (optional)
                        </p>
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={image.overlay?.enabled ?? false}
                            onChange={(e) =>
                              updateImageOverlay(index, "enabled", e.target.checked)
                            }
                            className="w-4 h-4 rounded accent-amber-500"
                          />
                          <span className="text-gray-200 text-xs">Show text</span>
                        </label>
                      </div>
                      <textarea
                        className={inputCls + " min-h-24 resize-y"}
                        value={image.overlay?.text ?? ""}
                        onChange={(e) =>
                          updateImageOverlay(index, "text", e.target.value)
                        }
                        placeholder={"Type the text for this slide.\nEach line you press Enter on becomes its own line on the hero."}
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        <input
                          className={inputCls}
                          value={image.overlay?.ctaLabel ?? ""}
                          onChange={(e) =>
                            updateImageOverlay(index, "ctaLabel", e.target.value)
                          }
                          placeholder="Button label (optional)"
                        />
                        <input
                          className={inputCls}
                          value={image.overlay?.ctaHref ?? ""}
                          onChange={(e) =>
                            updateImageOverlay(index, "ctaHref", e.target.value)
                          }
                          placeholder="Button link (optional)"
                        />
                      </div>
                      <p className="text-gray-500 text-[11px] mt-2">
                        Write one or more lines of text; each line break
                        shows as a new line on the hero. Each slide has its
                        own text — nothing here is shared with other images
                        or the video.
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
