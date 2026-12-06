"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LoadingImage as Image } from "@/components/LoadingImage";
import { cn } from "@/lib/utils";
import styles from "./timeline.module.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface TimelineListItem {
  label: string;
  description?: string;
}

export interface TimelineLink {
  label: string;
  href: string;
}

export interface TimelineItem {
  marker: string;
  title: string;
  paragraphs: string[];
  image: string;
  imageAlt?: string;
  // "cover" (default) fills the frame and may crop; "contain" always shows
  // the whole image untouched, letterboxed inside the frame if needed.
  imageFit?: "cover" | "contain";
  imageShape?: "standard" | "tall";
  list?: TimelineListItem[];
  link?: TimelineLink;
  signOff?: string[];
}

interface TimelineProps {
  items: TimelineItem[];
}

function TimelineEntry({ item, index }: { item: TimelineItem; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const imageSide: "left" | "right" = index % 2 === 0 ? "right" : "left";

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-image-side={imageSide}
      data-reveal={revealed ? "visible" : "pending"}
      className={cn(
        styles.entry,
        "relative py-6 pl-14 first:pt-3 last:pb-3 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 lg:py-8 lg:pl-0"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          styles.marker,
          "absolute left-[18px] top-10 z-10 flex -translate-x-1/2 items-center justify-center whitespace-nowrap rounded-full border border-[#c7b098] bg-[#fffaf2] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#8B5E3C] lg:left-1/2 lg:top-1/2 lg:-translate-y-1/2"
        )}
      >
        {item.marker}
      </span>

      <div
        className={cn(
          styles.image,
          "order-1",
          imageSide === "left" ? "lg:order-1 lg:pr-10" : "lg:order-2 lg:pl-10"
        )}
      >
        <div
          className={cn(
            "relative w-full max-w-md overflow-hidden rounded-2xl border border-[#D4C4B0] bg-[#EAD9C8]",
            item.imageFit === "contain"
              ? "aspect-[4/5]"
              : item.imageShape === "tall"
                ? "aspect-[4/3]"
                : "aspect-[16/10]"
          )}
        >
          <Image
            src={item.image}
            alt={item.imageAlt ?? ""}
            fill
            className={item.imageFit === "contain" ? "object-contain" : "object-cover"}
            sizes="(max-width: 1023px) 90vw, 420px"
          />
        </div>
      </div>

      <div
        className={cn(
          styles.text,
          "order-2 mt-5 lg:mt-0",
          imageSide === "left" ? "lg:order-2 lg:pl-10" : "lg:order-1 lg:pr-10 lg:text-right"
        )}
      >
        <h3 className="font-serif text-xl text-[#1A0E08] sm:text-2xl">
          {item.title}
        </h3>
        {item.paragraphs.map((paragraph, paragraphIndex) => (
          <p
            key={paragraphIndex}
            className="mt-2 text-sm leading-snug text-[#4A2512]/80 sm:text-[15px]"
          >
            {paragraph}
          </p>
        ))}
        {item.list && (
          <ul
            className={cn(
              "mt-3 space-y-1 text-sm leading-snug text-[#4A2512]/80",
              imageSide === "left" ? "lg:ml-auto" : undefined
            )}
          >
            {item.list.map((listItem) => (
              <li key={listItem.label}>
                <strong className="text-[#1A0E08]">{listItem.label}</strong>
                {listItem.description ? <>: {listItem.description}</> : null}
              </li>
            ))}
          </ul>
        )}
        {item.signOff && (
          <div className="mt-4 space-y-0.5">
            {item.signOff.map((line, lineIndex) => (
              <p
                key={lineIndex}
                className={cn(
                  lineIndex === 0
                    ? "font-serif text-xl text-[#1A0E08]"
                    : "text-sm italic text-[#8B5E3C]"
                )}
              >
                {line}
              </p>
            ))}
          </div>
        )}
        {item.link && (
          <Link
            href={item.link.href}
            className="mt-3 inline-flex items-center gap-2 border-b border-[#8B5E3C] pb-0.5 text-xs font-semibold uppercase tracking-widest text-[#8B5E3C] transition-opacity hover:opacity-80"
          >
            {item.link.label}
            <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
    </div>
  );
}

export function Timeline({ items }: TimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  // Drive the vertical line's fill with scroll position, so it visibly
  // "catches up" with the entries as the user scrolls down the timeline.
  useLayoutEffect(() => {
    const container = containerRef.current;
    const fill = fillRef.current;
    if (!container || !fill) return;

    const context = gsap.context(() => {
      // transformOrigin must be set via GSAP, not CSS: once GSAP animates a
      // transform property it takes over transform-origin management and
      // silently resets it to "50% 50%" (center), which made the fill grow
      // from the middle in both directions instead of filling top-down.
      gsap.set(fill, { scaleY: 0, transformOrigin: "top" });

      // Always animate the fill on scroll — this progress line is the
      // point of the section, so it plays regardless of the OS/browser's
      // reduced-motion preference (same as the "Our Partners" marquee).
      gsap.to(fill, {
        scaleY: 1,
        transformOrigin: "top",
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }, container);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 200);

    return () => {
      window.clearTimeout(refreshTimer);
      context.revert();
    };
  }, [items]);

  return (
    <div
      ref={containerRef}
      data-motion="system"
      className={cn(
        styles.timeline,
        "relative mx-auto max-w-5xl px-2 [--timeline-line-top:2.5rem] sm:[--timeline-line-top:2rem] md:[--timeline-line-top:1.5rem]"
      )}
    >
      <span aria-hidden="true" className={styles.trackLine} />
      <span aria-hidden="true" ref={fillRef} className={styles.fillLine} />
      {items.map((item, index) => (
        <TimelineEntry key={item.title} item={item} index={index} />
      ))}
    </div>
  );
}

export default Timeline;
