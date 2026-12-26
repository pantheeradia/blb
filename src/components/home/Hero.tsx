"use client";

import Link from "next/link";
import { LoadingImage as Image } from "@/components/LoadingImage";
import { LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_HERO_CONFIG,
  DEFAULT_HERO_IMAGES,
  DEFAULT_HERO_OVERLAY,
  DEFAULT_HERO_VIDEO_POSTER,
  heroOverlayLines,
  inferVideoMimeType,
  type HeroConfig,
} from "@/lib/heroConfig";

export function Hero({ config = DEFAULT_HERO_CONFIG }: { config?: HeroConfig }) {
  const hasVideo = Boolean(config.videoEnabled && config.videoUrl.trim());
  const videoUrl = config.videoUrl.trim();
  const mobileVideoUrl = (config.mobileVideoUrl ?? "").trim();
  const images =
    config.images.length > 0
      ? config.images
      : hasVideo
        ? []
        : DEFAULT_HERO_IMAGES;
  const videoPoster =
    config.videoPoster.trim() || images[0]?.src || DEFAULT_HERO_VIDEO_POSTER;
  const videoMime = inferVideoMimeType(videoUrl);
  const mobileVideoMime = mobileVideoUrl
    ? inferVideoMimeType(mobileVideoUrl)
    : undefined;

  type HeroSlide =
    | { kind: "video" }
    | { kind: "image"; image: (typeof images)[number]; imageIndex: number };

  const videoPosition = Math.max(
    0,
    Math.min(config.videoPosition ?? 0, images.length)
  );
  const slides: HeroSlide[] = [];
  images.forEach((image, imageIndex) => {
    if (hasVideo && imageIndex === videoPosition) slides.push({ kind: "video" });
    slides.push({ kind: "image", image, imageIndex });
  });
  if (hasVideo && videoPosition >= images.length) slides.push({ kind: "video" });

  const slideCount = slides.length;
  const [activeSlide, setActiveSlide] = useState(0);
  const [videoLoading, setVideoLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentSlide = slideCount > 0 ? activeSlide % slideCount : 0;
  const currentMedia = slides[currentSlide];

  // Each slide (the video, or any individual image) can carry its own
  // optional overlay text — never a single caption shared by every slide.
  const overlay =
    currentMedia?.kind === "video"
      ? config.videoOverlay ?? DEFAULT_HERO_OVERLAY
      : currentMedia?.kind === "image"
        ? currentMedia.image.overlay ?? DEFAULT_HERO_OVERLAY
        : DEFAULT_HERO_OVERLAY;
  const overlayLines = heroOverlayLines(overlay);
  const showOverlay = overlay.enabled && overlayLines.length > 0;

  // Always auto-advance the carousel — there's no pause control, so this
  // keeps running regardless of reduced-motion preference.
  useEffect(() => {
    if (slideCount <= 1) return;
    const timer = window.setTimeout(
      () => setActiveSlide((current) => (current + 1) % slideCount),
      6000
    );
    return () => window.clearTimeout(timer);
  }, [currentSlide, slideCount]);

  // Always try to autoplay the video slide when it's showing.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !hasVideo) return;
    if (currentMedia?.kind === "video") {
      void video.play().catch(() => setVideoLoading(false));
    } else {
      video.pause();
    }
  }, [currentMedia, hasVideo, videoUrl, mobileVideoUrl]);

  return (
    <section
      aria-label="Bean Leaf Brew highlights"
      aria-roledescription="carousel"
      className="relative overflow-hidden bg-espresso-brown pt-24"
    >
      <h1 className="sr-only">
        Bean Leaf Brew — Specialty Coffee Roasted in Whitefield, Bengaluru
      </h1>
      <div className="relative aspect-[4/3] max-h-[360px] w-full md:aspect-auto md:h-[66dvh] md:min-h-[520px] md:max-h-[700px]">
        <div className="absolute inset-0">
          <div
            // hero-slides (globals.css) forces the transition to always
            // play, beating the site-wide reduced-motion override.
            className="hero-slides absolute inset-0 flex will-change-transform"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {slides.map((slide, slideIndex) => {
              if (slide.kind === "video") {
                return (
                  <div
                    key="hero-video"
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${slideIndex + 1} of ${slideCount}`}
                    aria-hidden={slideIndex !== currentSlide}
                    className="relative h-full w-full shrink-0"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 scale-110 bg-cover bg-center blur-xl brightness-75 md:hidden"
                      style={{ backgroundImage: `url(${JSON.stringify(videoPoster)})` }}
                    />
                    <video
                      key={`${videoUrl}|${mobileVideoUrl}`}
                      ref={videoRef}
                      muted
                      loop
                      playsInline
                      preload="auto"
                      poster={videoPoster}
                      aria-label="Bean Leaf Brew coffee video"
                      className="absolute inset-0 h-full w-full object-contain md:object-cover"
                      onCanPlay={() => setVideoLoading(false)}
                      onPlaying={() => setVideoLoading(false)}
                      onWaiting={() => setVideoLoading(true)}
                      onError={() => setVideoLoading(false)}
                    >
                      {mobileVideoUrl && (
                        <source
                          media="(max-width: 767px)"
                          src={mobileVideoUrl}
                          type={mobileVideoMime}
                        />
                      )}
                      <source src={videoUrl} type={videoMime} />
                    </video>
                    {videoLoading && slideIndex === currentSlide && (
                      <span role="status" className="absolute right-6 top-6 text-white">
                        <LoaderCircle size={20} className="animate-spin motion-reduce:animate-none" />
                        <span className="sr-only">Loading video...</span>
                      </span>
                    )}
                  </div>
                );
              }

              const mobileSrc = slide.image.mobileSrc?.trim() || slide.image.src;
              const hasSeparateMobile = mobileSrc !== slide.image.src;
              return (
                <div
                  key={`${slide.image.src}-${slide.imageIndex}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${slideIndex + 1} of ${slideCount}`}
                  aria-hidden={slideIndex !== currentSlide}
                  className="relative h-full w-full shrink-0"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 scale-110 bg-cover bg-center blur-xl brightness-75 md:hidden"
                    style={{ backgroundImage: `url(${JSON.stringify(mobileSrc)})` }}
                  />
                  {hasSeparateMobile ? (
                    <>
                      <Image
                        src={slide.image.src}
                        alt={slide.image.alt}
                        fill
                        showLoadingPlaceholder={false}
                        preload={slide.imageIndex === 0}
                        sizes="100vw"
                        className="hidden object-cover object-[center_55%] md:block"
                      />
                      <Image
                        src={mobileSrc}
                        alt={slide.image.alt}
                        fill
                        showLoadingPlaceholder={false}
                        preload={slide.imageIndex === 0}
                        sizes="100vw"
                        className="object-contain md:hidden"
                      />
                    </>
                  ) : (
                    <Image
                      src={slide.image.src}
                      alt={slide.image.alt}
                      fill
                      showLoadingPlaceholder={false}
                      preload={slide.imageIndex === 0}
                      sizes="100vw"
                      className="object-contain md:object-cover md:object-[center_55%]"
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-espresso-brown/60 to-transparent" />
        </div>

        {showOverlay && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center">
            <div
              key={currentSlide}
              className="hero-overlay-enter pointer-events-auto max-w-md px-6 text-left text-white sm:px-10 md:px-14"
            >
              <h2 className="font-serif text-3xl leading-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)] sm:text-4xl md:text-5xl">
                {overlayLines.map((line, lineIndex) => (
                  <span className="block" key={lineIndex}>
                    {line}
                  </span>
                ))}
              </h2>
              {overlay.ctaLabel.trim() && overlay.ctaHref.trim() && (
                <Link
                  href={overlay.ctaHref}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-beige px-6 text-xs font-semibold uppercase tracking-[0.14em] text-espresso-brown transition-colors hover:bg-beige/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-light"
                >
                  {overlay.ctaLabel}
                </Link>
              )}
            </div>
          </div>
        )}

        {slideCount > 1 && (
          <div
            aria-label="Choose hero slide"
            className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center rounded-full bg-espresso-brown/35 px-1 backdrop-blur-sm"
          >
            {slides.map((slide, slideIndex) => (
              <button
                key={slide.kind === "video" ? "dot-video" : `dot-${slide.imageIndex}`}
                type="button"
                aria-label={
                  slide.kind === "video"
                    ? "Show video"
                    : `Show image ${slide.imageIndex + 1}: ${slide.image.alt}`
                }
                aria-pressed={slideIndex === currentSlide}
                onClick={() => setActiveSlide(slideIndex)}
                className="flex h-7 w-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-lilac-light"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    slideIndex === currentSlide
                      ? "bg-beige"
                      : "bg-white/60 hover:bg-white"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
