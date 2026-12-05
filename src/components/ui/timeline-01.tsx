"use client";

import Timeline, { type TimelineItem } from "@/components/ui/timeline-01-utils/timeline";
import { Badge } from "@/components/ui/badge";

const timelineData: TimelineItem[] = [
  {
    marker: "2023",
    title: "Our Roots & Inspiration",
    paragraphs: [
      "Every great journey begins with an idea. Ours began in 2023 with a vision to create better beverage experiences through quality ingredients, thoughtful craftsmanship and everyday convenience.",
      "Behind Bean Leaf Brew is our founder, Arun Pantheeradi, a food technology and operations management professional with over three decades of experience across global food and beverage companies, including Nestlé and FrieslandCampina.",
      "His extensive journey across industries, cultures and food traditions shaped our approach to product development, quality and innovation. With a deep understanding of food science and consumer preferences, he envisioned a brand that brings together authentic ingredients, exceptional taste and convenience.",
    ],
    image: "/images/about-founder-arun.jpeg",
    imageAlt: "Arun Pantheeradi, founder of Bean Leaf Brew",
    imageFit: "contain",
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
    image: "/images/Roasted-Beans.avif",
    imageAlt: "",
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
  return (
    <section className="overflow-hidden bg-white">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="border-x border-b border-[#D4C4B0] px-6 py-8 sm:px-8 md:py-10">
          <div className="max-w-2xl space-y-4">
            <Badge
              variant="outline"
              className="rounded-full border-[#D4C4B0] bg-[#F7F0E6] px-3 py-1 font-normal text-[#4A2512]"
            >
              Our Story
            </Badge>
            <div className="space-y-3">
              <h1 className="font-serif text-3xl tracking-tight text-[#1A0E08] md:text-4xl lg:text-5xl">
                From 2023 to Today
              </h1>
              <p className="text-base leading-relaxed text-[#4A2512]/75 md:text-lg">
                A journey of passion, growth and innovation.
              </p>
            </div>
          </div>
        </div>
        <div className="border-x border-[#D4C4B0] pb-8 md:pb-10">
          <Timeline items={timelineData} />
        </div>
      </div>
    </section>
  );
};

export default TimelineBlock01;
