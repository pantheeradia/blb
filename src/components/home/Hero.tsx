"use client";

import { LoadingImage as Image } from "@/components/LoadingImage";
import { LoaderCircle, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  DEFAULT_HERO_CONFIG,
  DEFAULT_HERO_IMAGES,
  DEFAULT_HERO_VIDEO_POSTER,
  inferVideoMimeType,
  type HeroConfig,
} from "@/lib/heroConfig";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const mediaQuery = window.matchMedia(reducedMotionQuery);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function getReducedMotionServerSnapshot() {
  return true;
}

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
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoLoading, setVideoLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const currentSlide = slideCount > 0 ? activeSlide % slideCount : 0;

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion || slideCount <= 1) return;
    const timer = window.setTimeout(
      () => setActiveSlide((current) => (current + 1) % slideCount),
      3000
    );
    return () => window.clearTimeout(timer);
  }, [currentSlide, isPlaying, prefersReducedMotion, slideCount]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !hasVideo) return;
    if (currentSlide === 0 && isPlaying && !prefersReducedMotion) {
      void video.play().catch(() => setVideoLoading(false));
    } else {
      video.pause();
    }
  }, [currentSlide, hasVideo, isPlaying, prefersReducedMotion, videoUrl]);

  return (
    <section
      aria-label="Bean Leaf Brew highlights"
      aria-roledescription="carousel"
      className="relative overflow-hidden bg-[#0F0705] pt-24"
    >
      <h1 className="sr-only">
        Bean Leaf Brew — Specialty Coffee Roasted in Whitefield, Bengaluru
      </h1>
      <div className="relative min-h-[400px] sm:min-h-[440px] md:h-[60dvh] md:min-h-[460px] md:max-h-[640px]">
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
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
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#20110c]/50 to-transparent" />
        </div>

        {slideCount > 1 && (
          <div
            aria-label="Choose hero slide"
            className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center rounded-full bg-[#20110c]/25 px-1 backdrop-blur-sm"
          >
            {hasVideo && (
              <button
                type="button"
                aria-label="Show video"
                aria-pressed={currentSlide === 0}
                onClick={() => setActiveSlide(0)}
                className="flex h-7 w-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#e4b97d]"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    currentSlide === 0 ? "bg-[#e4b97d]" : "bg-white/60 hover:bg-white"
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
                  className="flex h-7 w-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#e4b97d]"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-colors ${
                      slideIndex === currentSlide
                        ? "bg-[#e4b97d]"
                        : "bg-white/60 hover:bg-white"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
        <button
          type="button"
          aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
          onClick={() => setIsPlaying((playing) => !playing)}
          className="absolute bottom-4 right-5 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-[#20110c]/35 text-[#fffaf2] backdrop-blur-sm hover:bg-[#20110c]/60 focus-visible:outline-2 focus-visible:outline-[#e4b97d]"
        >
          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
        </button>
      </div>
    </section>
  );
}
