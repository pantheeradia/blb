"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Timeline, { type TimelineItem } from "@/components/ui/timeline-01-utils/timeline";

const timelineData: TimelineItem[] = [
  {
    marker: "2023",
    title: "Our Roots & Inspiration",
    paragraphs: [
      "Every great journey begins with an idea. Ours began in 2023 with a vision to create better beverage experiences through quality ingredients, thoughtful craftsmanship and everyday convenience.",
      "Behind Bean Leaf Brew is our founder, Arun Pantheeradi, a food technology and operations management professional with over three decades of experience across global food and beverage companies, including Nestlé and FrieslandCampina.",
      "His extensive journey across industries, cultures and food traditions shaped our approach to product development, quality and innovation. With a deep understanding of food science and consumer preferences, he envisioned a brand that brings together authentic ingredients, exceptional taste and convenience.",
    ],
    image: "/images/arunSir.jpeg",
    imageAlt: "Arun Pantheeradi, founder of Bean Leaf Brew",
    imageFit: "cover",
    imageShape: "tall",
  },
  {
    marker: "Coffee",
    title: "Our Love for Coffee",
    paragraphs: [
      "We source high-quality coffee beans from sustainable farms in Chikkamagaluru, Karnataka, a region renowned for its rich coffee-growing heritage. We carefully select our coffee to bring out distinctive flavour profiles, freshness and character in every cup.",
      "From freshly roasted coffee and roast & ground blends to traditional South Indian Filter Coffee decoction, our coffee range reflects our passion for quality, consistency and the art of brewing.",
    ],
    image: "/images/about-coffee-harvest.jpeg",
    imageAlt: "Hand-picking ripe coffee cherries into a woven basket",
    link: { label: "Discover our coffee", href: "/shop?category=whole-bean#catalog" },
  },
  {
    marker: "Café",
    title: "Our Café Experience",
    paragraphs: [
      "Our passion for beverages extends beyond the products we create.",
      "At our café and experience centre in Whitefield, Bengaluru, we bring our love for coffee, tea and innovative beverages closer to our customers. More importantly, it gives us an opportunity to connect with our customers, understand their preferences and continuously evolve with their expectations.",
    ],
    image: "/images/booking.jpg",
    imageAlt: "Bean Leaf Brew café in Whitefield, Bengaluru",
    link: { label: "Find us in Whitefield", href: "/contact#location" },
  },
  {
    marker: "Team",
    title: "Our Team",
    paragraphs: [
      "Great products begin with passionate people and a shared vision.",
      "Behind every cup is a team driven by dedication, creativity and a love for what they do. Together, we turn ideas into experiences, ensuring quality in every detail and happiness in every sip.",
      "Because our greatest strength is not just what we create, but the people who make it possible.",
    ],
    image: "/images/about-team-barista.webp",
    imageAlt: "Barista preparing espresso at a coffee machine",
  },
  {
    marker: "HOYYA",
    title: "Introducing HOYYA — A New Way to Sip",
    paragraphs: [
      "Life is complicated. Your tea shouldn't be.",
      "Our passion for beverages grew beyond coffee, inspiring HOYYA — our innovation-led sub-brand for healthier, flavourful everyday indulgence.",
      "From Tea and Matcha to delicious Protein Blends, HOYYA brings together real ingredients, great taste and everyday convenience, with no added artificial flavours, colours or preservatives.",
      "Just add water or milk and enjoy a little goodness in every sip. That's HOYYA!",
    ],
    image: "/images/front-page-hoyya-matcha.png",
    imageAlt: "HOYYA matcha",
    link: { label: "Explore HOYYA", href: "/shop?category=hoyya-matcha#catalog" },
  },
  {
    marker: "2026",
    title: "Our Journey Continues…",
    paragraphs: [
      "Since 2023, we continue to grow, innovate and create better beverage experiences. We are grateful to our customers, partners, farmers and dedicated team who make this journey possible.",
      "Because it's never just about what's in the cup, but the goodness and joy in every sip.",
    ],
    image: "/images/front-page-hoyya-tea.png",
    imageAlt: "HOYYA tea",
    signOff: ["Bean Leaf Brew & HOYYA", "A Little Goodness in Every Sip.", "Made for Your Everyday Moments."],
    link: { label: "Explore the shop", href: "/shop" },
  },
];

const TimelineBlock01 = () => {
  const storyLabelRef = useRef<HTMLAnchorElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const stopAutoScrollRef = useRef<(() => void) | null>(null);
  const [storyLabelInView, setStoryLabelInView] = useState(false);

  const scrollToPageEnd = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    stopAutoScrollRef.current?.();

    const start = window.scrollY;
    const startTime = performance.now();
    const duration = 90_000;

    const stopAutoScroll = () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      window.removeEventListener("wheel", stopAutoScroll);
      window.removeEventListener("touchstart", stopAutoScroll);
      window.removeEventListener("keydown", stopAutoScroll);
      window.removeEventListener("pointerdown", stopAutoScroll);
      if (stopAutoScrollRef.current === stopAutoScroll) {
        stopAutoScrollRef.current = null;
      }
    };

    const animateScroll = (time: number) => {
      const progress = Math.min((time - startTime) / duration, 1);
      const end = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({
        top: start + (end - start) * progress,
        behavior: "instant",
      });

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animateScroll);
      } else {
        stopAutoScroll();
      }
    };

    stopAutoScrollRef.current = stopAutoScroll;
    window.addEventListener("wheel", stopAutoScroll, { passive: true });
    window.addEventListener("touchstart", stopAutoScroll, { passive: true });
    window.addEventListener("keydown", stopAutoScroll);
    window.addEventListener("pointerdown", stopAutoScroll);
    window.history.pushState(null, "", "#story-end");
    animationFrameRef.current = requestAnimationFrame(animateScroll);
  };

  useEffect(() => {
    const storyLabel = storyLabelRef.current;
    if (!storyLabel) return;

    const observer = new IntersectionObserver(
      ([entry]) => setStoryLabelInView(entry.isIntersecting),
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
    );
    observer.observe(storyLabel);

    return () => observer.disconnect();
  }, []);

  useEffect(() => () => stopAutoScrollRef.current?.(), []);

  return (
    <section className="overflow-hidden bg-white">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <header className="mx-auto max-w-4xl py-10 text-left sm:py-12 md:py-14">
          <div className="relative left-1/2 -mt-10 isolate h-36 w-screen -translate-x-1/2 sm:-mt-12 sm:h-40 md:-mt-14 md:h-44">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-56 overflow-hidden sm:h-60 md:h-64">
              <Image
                src="/images/about-story-coffee-harvest.webp"
                alt=""
                fill
                preload
                quality={85}
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover object-center"
              />
            </div>
            <div className="absolute inset-x-0 top-0 z-10 h-56 w-full sm:h-60 md:h-64">
              <div className="relative mx-auto h-full w-full max-w-6xl px-6 sm:px-8">
                <a
                  ref={storyLabelRef}
                  href="#story-end"
                  onClick={scrollToPageEnd}
                  className={`${storyLabelInView ? "story-heading-enter" : ""} absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-serif text-5xl font-bold text-beige drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-beige sm:text-6xl`}
                >
                  Our Story
                </a>
                <div className="absolute inset-x-6 bottom-4 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] sm:inset-x-8">
                  <h1 className="font-serif text-xl font-normal leading-tight text-beige sm:text-2xl">
                    From 2023 to Today
                  </h1>
                  <p className="mt-1 text-sm leading-snug text-beige/95 sm:text-[15px]">
                    A journey of passion, growth and innovation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>
        <div className="border-x border-[#D4C4B0] pt-8 pb-8 md:pb-10">
          <Timeline items={timelineData} />
        </div>
      </div>
    </section>
  );
};

export default TimelineBlock01;
