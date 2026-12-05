"use client";

import Timeline, { type TimelineItem } from "@/components/ui/timeline-01-utils/timeline";
import { Badge } from "@/components/ui/badge";

const timelineData: TimelineItem[] = [
  {
    marker: "2023",
    title: "A Little Goodness in Every Sip",
    paragraphs: [
      "Every great journey begins with a simple idea. Ours began in 2023 with a vision to create better beverage experiences by bringing together quality ingredients, thoughtful craftsmanship and everyday convenience.",
      "At Bean Leaf Brew, we believe that what goes into your cup matters just as much as the experience of enjoying it. Our purpose is to make everyday moments more delightful through beverages that celebrate authentic ingredients, distinctive flavours and uncompromising quality.",
    ],
    image: "/images/hero-image.jpeg",
    imageAlt: "Bean Leaf Brew coffee",
  },
  {
    marker: "Founder",
    title: "Our Roots & Inspiration",
    paragraphs: [
      "Behind Bean Leaf Brew is our founder, Arun Pantheeradi, a food technology and operations management professional with over three decades of experience across global food and beverage companies, including Nestlé and FrieslandCampina.",
      "His extensive journey across industries, cultures and food traditions shaped our approach to product development, quality and innovation. With a deep understanding of food science and consumer preferences, he envisioned a brand that brings together authentic ingredients, exceptional taste and convenience.",
    ],
    image: "/images/weekly-roast.webp",
    imageAlt: "Freshly roasted coffee beans",
  },
  {
    marker: "Coffee",
    title: "Our Love for Coffee",
    paragraphs: [
      "Coffee is where our journey began.",
      "We source high-quality coffee beans from sustainable farms in Chikkamagaluru, Karnataka, a region renowned for its rich coffee-growing heritage. We carefully select our coffee to bring out distinctive flavour profiles, freshness and character in every cup.",
      "From freshly roasted coffee and roast & ground blends to traditional South Indian Filter Coffee decoction, our coffee range reflects our passion for quality, consistency and the art of brewing. Every blend is thoughtfully developed to bring you closer to the experience of good coffee.",
    ],
    image: "/images/front-page-whole-bean.png",
    imageAlt: "Bean Leaf Brew whole bean coffee",
    link: { label: "Discover our coffee", href: "/shop?category=whole-bean#catalog" },
  },
  {
    marker: "Café",
    title: "More Than Coffee – Our Café Experience",
    paragraphs: [
      "Our passion for beverages extends beyond the products we create.",
      "At our café and experience centre in Whitefield, Bengaluru, we bring our love for coffee, tea and innovative beverages closer to our customers. It is a place to discover new flavours, enjoy thoughtfully prepared drinks and experience the world of Bean Leaf Brew.",
      "More importantly, it gives us an opportunity to connect with our customers, understand their preferences and continuously evolve with their expectations.",
    ],
    image: "/images/booking.jpg",
    imageAlt: "Bean Leaf Brew café in Whitefield, Bengaluru",
    link: { label: "Find us in Whitefield", href: "/contact#location" },
  },
  {
    marker: "Team",
    title: "The People Behind Every Sip",
    paragraphs: [
      "Great products are created by passionate people working towards a shared vision.",
      "Our dedicated team brings together expertise, creativity and commitment across sourcing, product development, roasting, operations and customer experience. Their collaborative efforts ensure smooth and efficient workflows, consistent quality and timely fulfilment of customer requirements.",
      "We believe that every satisfied customer is a reflection of the people and passion behind the brand. Our team's dedication continues to drive us forward, one cup at a time.",
    ],
    image: "/images/Roasted-Beans.avif",
    imageAlt: "",
    list: [
      { label: "Sourcing" },
      { label: "Product development" },
      { label: "Roasting" },
      { label: "Operations" },
      { label: "Customer experience" },
    ],
  },
  {
    marker: "HOYYA",
    title: "Introducing HOYYA – A New Way to Enjoy Everyday Beverages",
    paragraphs: [
      "Life is complicated. Your tea shouldn't be.",
      "As our journey evolved, so did our vision. We wanted to make thoughtfully crafted beverages more accessible, convenient and enjoyable for everyone. This inspiration led to HOYYA, our beverage innovation sub-brand.",
      "HOYYA brings together real tea, fruit and spices in thoughtfully developed instant premixes, making it easier to enjoy a refreshing and delicious cup wherever life takes you.",
    ],
    image: "/images/front-page-hoyya-matcha.png",
    imageAlt: "HOYYA matcha",
    list: [
      { label: "Tea", description: "Green Tea, Black Tea and Milk Tea blends." },
      { label: "Matcha", description: "Thoughtfully crafted matcha beverages." },
      { label: "Protein Drinks", description: "Delicious protein blends in exciting combinations, including Kesar and Chocolate." },
    ],
    link: { label: "Explore HOYYA", href: "/shop?category=hoyya-matcha#catalog" },
  },
  {
    marker: "Philosophy",
    title: "Our Philosophy – Thoughtfully Crafted, Naturally Inspired",
    paragraphs: [
      "Whether it is a freshly brewed cup of coffee, a traditional filter coffee decoction or a refreshing cup of HOYYA, our philosophy remains the same.",
      "We believe in letting real ingredients speak for themselves. Our formulations focus on authentic ingredients without added artificial preservatives, colours or flavours, delivering convenience without compromising on taste. At your desk, on the road or between plans, HOYYA makes enjoying your favourite beverage effortless. Just add water or milk and make it HOYYA!",
    ],
    image: "/images/coffee-concentrate-category.jpeg",
    imageAlt: "",
    list: [
      { label: "Quality First", description: "Carefully selected ingredients and attention to detail at every stage." },
      { label: "Authenticity", description: "Celebrating genuine ingredients and flavours rather than relying on artificial additions." },
      { label: "Thoughtful Innovation", description: "Constantly exploring new ideas, combinations and beverage experiences." },
      { label: "Convenience", description: "Making quality beverages easier to enjoy, wherever everyday life takes you." },
      { label: "Customer Happiness", description: "Putting customer satisfaction at the heart of everything we do." },
    ],
  },
  {
    marker: "2026",
    title: "Our Journey Continues…",
    paragraphs: [
      "From our beginning in 2023 to our growing family of coffee, café and instant beverage experiences, we continue to explore, innovate and create with the same passion that started it all.",
      "We are grateful to everyone who has been part of our journey – our customers, partners, farmers and, above all, our dedicated team.",
      "Because for us, it's never just about what's in the cup. It's about the little moments, the experiences and the goodness we bring into everyday life.",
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
                A Little Goodness in Every Sip.
              </h1>
              <p className="text-base leading-relaxed text-[#4A2512]/75 md:text-lg">
                Bean Leaf Brew — Made for Your Everyday Moments.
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
