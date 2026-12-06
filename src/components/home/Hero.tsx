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
  const images =
    config.images.length > 0
      ? config.images
      : hasVideo
        ? []
        : DEFAULT_HERO_IMAGES;
  const videoPoster =
    config.videoPoster.trim() || images[0]?.src || DEFAULT_HERO_VIDEO_POSTER;
  const videoMime = inferVideoMimeType(videoUrl);

  const slideCount = (hasVideo ? 1 : 0) + images.length;
  const [activeSlide, setActiveSlide] = useState(0);
  const [videoLoading, setVideoLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentSlide = slideCount > 0 ? activeSlide % slideCount : 0;

  // Each slide (the video, or any individual image) can carry its own
  // optional overlay text — never a single caption shared by every slide.
  const overlay =
    hasVideo && currentSlide === 0
      ? config.videoOverlay ?? DEFAULT_HERO_OVERLAY
      : images[hasVideo ? currentSlide - 1 : currentSlide]?.overlay ??
        DEFAULT_HERO_OVERLAY;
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
    if (currentSlide === 0) {
      void video.play().catch(() => setVideoLoading(false));
    } else {
      video.pause();
    }
  }, [currentSlide, hasVideo, videoUrl]);

  return (
    <section
      aria-label="Bean Leaf Brew highlights"
      aria-roledescription="carousel"
      className="relative overflow-hidden bg-espresso-brown pt-24"
    >
      <h1 className="sr-only">
        Bean Leaf Brew — Specialty Coffee Roasted in Whitefield, Bengaluru
      </h1>
      <div className="relative min-h-[460px] sm:min-h-[500px] md:h-[68dvh] md:min-h-[540px] md:max-h-[720px]">
        <div className="absolute inset-0">
          <div
            // hero-slides (globals.css) forces the transition to always
            // play, beating the site-wide reduced-motion override.
            className="hero-slides absolute inset-0 flex will-change-transform"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {hasVideo && (
              <div
                role="group"
                aria-roledescription="slide"
                aria-label={`1 of ${slideCount}`}
                aria-hidden={currentSlide !== 0}
                className="relative h-full w-full shrink-0"
              >
                <video
                  key={videoUrl}
                  ref={videoRef}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  poster={videoPoster}
                  aria-label="Bean Leaf Brew coffee video"
                  className="absolute inset-0 h-full w-full object-cover"
                  onCanPlay={() => setVideoLoading(false)}
                  onPlaying={() => setVideoLoading(false)}
                  onWaiting={() => setVideoLoading(true)}
                  onError={() => setVideoLoading(false)}
                >
                  <source src={videoUrl} type={videoMime} />
                </video>
                {videoLoading && currentSlide === 0 && (
                  <span role="status" className="absolute right-6 top-6 text-white">
                    <LoaderCircle size={20} className="animate-spin motion-reduce:animate-none" />
                    <span className="sr-only">Loading video...</span>
                  </span>
                )}
              </div>
            )}
            {images.map((image, index) => {
              const slideIndex = hasVideo ? index + 1 : index;
              return (
                <div
                  key={`${image.src}-${index}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${slideIndex + 1} of ${slideCount}`}
                  aria-hidden={slideIndex !== currentSlide}
                  className="relative h-full w-full shrink-0"
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    preload={index === 0}
                    sizes="100vw"
                    className="object-cover object-[center_55%]"
                  />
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
            {hasVideo && (
              <button
                type="button"
                aria-label="Show video"
                aria-pressed={currentSlide === 0}
                onClick={() => setActiveSlide(0)}
                className="flex h-7 w-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-lilac-light"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    currentSlide === 0 ? "bg-beige" : "bg-white/60 hover:bg-white"
                  }`}
                />
              </button>
            )}
            {images.map((image, index) => {
              const slideIndex = hasVideo ? index + 1 : index;
              return (
                <button
                  key={`${image.src}-${index}`}
                  type="button"
                  aria-label={`Show image ${index + 1}: ${image.alt}`}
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
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
