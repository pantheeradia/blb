"use client";

import Link from "next/link";
import { LoadingImage as Image } from "@/components/LoadingImage";
import { ArrowUpRight, LoaderCircle, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_HERO_CONFIG,
  DEFAULT_HERO_IMAGES,
  DEFAULT_HERO_VIDEO_POSTER,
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
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoLoading, setVideoLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentSlide = slideCount > 0 ? activeSlide % slideCount : 0;

  useEffect(() => {
    if (!isPlaying || slideCount <= 1) return;
    const timer = window.setTimeout(
      () => setActiveSlide((current) => (current + 1) % slideCount),
      3000
    );
    return () => window.clearTimeout(timer);
  }, [currentSlide, isPlaying, slideCount]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !hasVideo) return;
    if (currentSlide === 0 && isPlaying) {
      void video.play().catch(() => setVideoLoading(false));
    } else {
      video.pause();
    }
  }, [currentSlide, hasVideo, isPlaying, videoUrl]);

  return (
    <section
      aria-label="Bean Leaf Brew highlights"
      aria-roledescription="carousel"
      className="relative overflow-hidden bg-[#0F0705] pt-20"
    >
      <div className="relative">
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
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
                  autoPlay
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
                    <LoaderCircle size={20} className="animate-spin" />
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
          <div className="absolute inset-0 bg-gradient-to-r from-[#20110c]/95 via-[#20110c]/55 to-[#20110c]/10" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#20110c]/60 to-transparent" />
        </div>

        {/* Content overlay */}
        <div className="relative z-10 flex min-h-[480px] items-center sm:min-h-[500px] md:h-[66dvh] md:min-h-[480px] md:max-h-[680px]">
          <div className="mx-auto w-full max-w-7xl px-6 pb-20 pt-10 sm:px-8 md:py-16">
            <div className="max-w-lg">
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-[#d7a35f]" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d7a35f]">
                  Roasted in Whitefield, Bengaluru
                </p>
              </div>

              <h1 className="max-w-[13ch] font-serif text-[clamp(2.6rem,4.5vw,4.5rem)] leading-[1.02] tracking-[-0.035em] text-[#fffaf2] text-balance">
                Your morning coffee, roasted in Whitefield.
              </h1>

              <p className="mt-4 max-w-md text-base leading-7 text-[#fffaf2]/95">
                Shop whole beans and ground coffee from Karnataka estates, or pick an instant blend for a quicker cup.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link
                  href="/shop"
                  className="group inline-flex min-h-12 items-center gap-3 bg-[#d7a35f] px-6 text-sm font-semibold tracking-wide text-[#20110c] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#e2b979] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d7a35f] active:translate-y-0"
                >
                  Shop coffee
                  <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  href="#collections"
                  className="px-2 py-3 text-sm font-semibold tracking-wide text-[#fffaf2] underline decoration-[#d7a35f] underline-offset-8 transition-colors hover:text-[#d7a35f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d7a35f]"
                >
                  Browse by category
                </Link>
              </div>
            </div>
          </div>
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
