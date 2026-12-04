"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { ArrowUpRight, Coffee, CupSoda, Leaf, MapPin, Sparkles, Users } from "lucide-react";

type RevealRef = { current: HTMLDivElement | null };

function useReveal(threshold = 0.12, once = true) {
  const ref = useRef<RevealRef["current"]>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setVisible(false);
          }
        });
      },
      { threshold, rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once]);

  return { ref, visible };
}

const reveal = "transition-all duration-1000 ease-out";
const base =
  "opacity-0 translate-y-10 sm:translate-y-0 " + reveal;
const visibleBase = "opacity-100 translate-y-0";

export default function AboutContent() {
  return (
    <>
      <Nav />
      <CartDrawer />
      <main className="min-h-screen bg-white text-[#1A0E08]">
        {/* ── Hero Story Header ── */}
        <section className="relative h-[64vh] min-h-[560px] overflow-hidden">
          <Image
            src="/images/DB_Beans_01.webp"
            alt="Freshly roasted coffee beans"
            fill
            priority
            sizes="100vw"
            className="object-cover object-top opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A0E08]/80 via-[#1A0E08]/40 to-transparent" />
          <div className="relative z-10 max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 h-full flex flex-col items-center justify-end pb-20 sm:pb-28">
            <div
              ref={useReveal().ref}
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C9953C]/40 bg-[#C9953C]/10 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C9953C] ${base}`}
            >
              <Sparkles size={14} strokeWidth={1.5} aria-hidden="true" />
              Our Story
            </div>
            <h1
              className={`font-serif text-5xl md:text-7xl lg:text-8xl leading-[1.05] tracking-[-0.04em] text-[#F7F0E6] mb-6 md:mb-8 text-center ${
                base
              }`}
            >
              A Little Goodness<br />
              in Every Sip.
            </h1>
            <p
              className={`max-w-2xl text-center text-lg md:text-xl text-[#F7F0E6]/90 leading-relaxed ${base}`}
              style={{ transitionDelay: "150ms" }}
            >
              Bean Leaf Brew — Made for Your Everyday Moments.
            </p>
          </div>
        </section>

        {/* ── Intro ── */}
        <section className="py-20 sm:py-28 border-b border-[#E7DCCD]">
          <div className="mx-auto max-w-5xl px-6 sm:px-8 lg:px-12">
            <div className="grid gap-12 md:grid-cols-2 lg:gap-16 items-center">
              <div
                ref={useReveal().ref}
                className={`relative ${base}`}
              >
                <div className="absolute -inset-1 bg-[#C9953C] blur-3xl opacity-20 rounded-full" />
                <div className="relative z-10 h-64 md:h-80 w-full rounded-3xl overflow-hidden border border-[#E7DCCD]/60 shadow-[0_20px_40px_rgba(26,14,8,0.10)]">
                  <Image
                    src="/images/hero-image.jpeg"
                    alt="Barista at Bean Leaf Brew roastery"
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
              </div>
              <div className="space-y-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9953C]">
                  Where it began
                </p>
                <h2 className="font-serif text-3xl md:text-4xl leading-tight tracking-[-0.03em] text-[#1A0E08]">
                  Every great journey begins with a simple idea.
                </h2>
                <p className="leading-7 text-[#4D3826] text-sm md:text-base">
                  Ours began in 2023 with a vision to create better beverage
                  experiences by bringing together quality ingredients,
                  thoughtful craftsmanship and everyday convenience.
                </p>
                <p className="leading-7 text-[#4D3826] text-sm md:text-base">
                  At Bean Leaf Brew, we believe that what goes into your cup
                  matters just as much as the experience of enjoying it. Our
                  purpose is to make everyday moments more delightful through
                  beverages that celebrate authentic ingredients, distinctive
                  flavours and uncompromising quality.
                </p>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C9953C] border-b border-[#C9953C] pb-0.5 hover:text-[#4A2512] hover:border-[#4A2512] transition-colors"
                >
                  Explore the shop <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Founder / Roots ── */}
        <section className="py-20 sm:py-28 bg-[#FAF8F3]">
          <div className="mx-auto max-w-5xl px-6 sm:px-8 lg:px-12">
            <div className="grid gap-16 md:grid-cols-2 lg:gap-24 items-center">
              <div
                ref={useReveal().ref}
                className={`order-2 md:order-1 ${base}`}
              >
                <h2 className="font-serif text-4xl md:text-5xl leading-tight tracking-[-0.03em] text-[#1A0E08] mb-6">
                  Our Roots &amp; Inspiration
                </h2>
                <p className="leading-7 text-[#4D3826] text-sm md:text-base mb-6">
                  Behind Bean Leaf Brew is our founder, <strong>Arun
                  Pantheeradi</strong>, a food technology and operations
                  management professional with over three decades of experience
                  across global food and beverage companies, including Nestlé
                  and FrieslandCampina.
                </p>
                <p className="leading-7 text-[#4D3826] text-sm md:text-base">
                  His extensive journey across industries, cultures and food
                  traditions shaped our approach to product development,
                  quality and innovation. With a deep understanding of food
                  science and consumer preferences, he envisioned a brand that
                  brings together authentic ingredients, exceptional taste and
                  convenience.
                </p>
              </div>
              <div
                ref={useReveal(0.1).ref}
                className={`order-1 md:order-2 relative ${base}`}
              >
                <div className="h-72 md:h-96 w-full rounded-3xl overflow-hidden border border-[#E7DCCD]/60 shadow-[0_20px_40px_rgba(26,14,8,0.10)]">
                  <Image
                    src="/images/owner.jpg"
                    alt="Arun Pantheeradi, founder of Bean Leaf Brew"
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
                <p className="mt-4 text-[10px] uppercase tracking-widest text-[#8B7762]">
                  Founder · Bean Leaf Brew
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Coffee ── */}
        <section className="py-20 sm:py-28 border-b border-[#E7DCCD]">
          <div className="mx-auto max-w-5xl px-6 sm:px-8 lg:px-12">
            <div className="grid gap-16 md:grid-cols-2 lg:gap-24 items-center">
              <div
                ref={useReveal().ref}
                className={`${base}`}
              >
                <div className="h-72 md:h-96 w-full rounded-3xl overflow-hidden border border-[#E7DCCD]/60 shadow-[0_20px_40px_rgba(26,14,8,0.10)]">
                  <Image
                    src="/images/DB_Beans_02.webp"
                    alt="Coffee beans from Chikkamagaluru"
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
              </div>
              <div
                ref={useReveal(0.1).ref}
                className={`space-y-6 ${base}`}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C9953C]/40 bg-[#C9953C]/10 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C9953C]">
                  <Coffee size={14} strokeWidth={1.5} aria-hidden="true" />
                  Our Love for Coffee
                </div>
                <h2 className="font-serif text-4xl md:text-5xl leading-tight tracking-[-0.03em] text-[#1A0E08]">
                  Coffee is where our journey began.
                </h2>
                <p className="leading-7 text-[#4D3826] text-sm md:text-base mb-6">
                  We source high-quality coffee beans from sustainable farms in
                  <strong>Chikkamagaluru, Karnataka</strong>, a region renowned
                  for its rich coffee-growing heritage. We carefully select our
                  coffee to bring out distinctive flavour profiles, freshness
                  and character in every cup.
                </p>
                <p className="leading-7 text-[#4D3826] text-sm md:text-base">
                  From freshly roasted coffee and roast &amp; ground blends to
                  traditional South Indian Filter Coffee decoction, our coffee
                  range reflects our passion for quality, consistency and the
                  art of brewing. Every blend is thoughtfully developed to
                  bring you closer to the experience of good coffee.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Café ── */}
        <section className="py-20 sm:py-28 bg-[#FAF8F3]">
          <div className="mx-auto max-w-5xl px-6 sm:px-8 lg:px-12">
            <div className="grid gap-16 md:grid-cols-2 lg:gap-24 items-center">
              <div
                ref={useReveal().ref}
                className={`order-2 md:order-1 space-y-6 ${base}`}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C9953C]/40 bg-[#C9953C]/10 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C9953C]">
                  <MapPin size={14} strokeWidth={1.5} aria-hidden="true" />
                  Our Café Experience
                </div>
                <h2 className="font-serif text-4xl md:text-5xl leading-tight tracking-[-0.03em] text-[#1A0E08]">
                  More Than Coffee
                </h2>
                <p className="leading-7 text-[#4D3826] text-sm md:text-base mb-6">
                  Our passion for beverages extends beyond the products we
                  create. At our café and experience centre in
                  <strong>Whitefield, Bengaluru</strong>, we bring our love for
                  coffee, tea and innovative beverages closer to our customers.
                </p>
                <p className="leading-7 text-[#4D3826] text-sm md:text-base">
                  It is a place to discover new flavours, enjoy thoughtfully
                  prepared drinks and experience the world of Bean Leaf Brew.
                  More importantly, it gives us an opportunity to connect with
                  our customers, understand their preferences and continuously
                  evolve with their expectations.
                </p>
                <Link
                  href="/contact#location"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C9953C] border-b border-[#C9953C] pb-0.5 hover:text-[#4A2512] hover:border-[#4A2512] transition-colors"
                >
                  Find BLB Near You <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
              <div
                ref={useReveal(0.1).ref}
                className={`order-1 md:order-2 relative ${base}`}
              >
                <div className="h-72 md:h-96 w-full rounded-3xl overflow-hidden border border-[#E7DCCD]/60 shadow-[0_20px_40px_rgba(26,14,8,0.10)]">
                  <Image
                    src="/images/HB_03.webp"
                    alt="Bean Leaf Brew café experience centre"
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Team ── */}
        <section className="py-20 sm:py-28 border-b border-[#E7DCCD]">
          <div className="mx-auto max-w-5xl px-6 sm:px-8 lg:px-12">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C9953C]/40 bg-[#C9953C]/10 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C9953C] mx-auto mb-6">
                <Users size={14} strokeWidth={1.5} aria-hidden="true" />
                The People
              </div>
              <h2
                ref={useReveal().ref}
                className={`font-serif text-4xl md:text-5xl leading-tight tracking-[-0.03em] text-[#1A0E08] mb-8 ${base}`}
              >
                The People Behind Every Sip
              </h2>
              <p className="max-w-xl mx-auto leading-7 text-[#4D3826] text-sm md:text-base">
                Great products are created by passionate people working towards
                a shared vision. Our dedicated team brings together expertise,
                creativity and commitment across sourcing, product development,
                roasting, operations and customer experience.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  role: "Sourcing & Quality",
                  text: "Selecting authentic ingredients from sustainable farms and award-winning estates.",
                },
                {
                  role: "Product Development",
                  text: "Crafting distinctive flavour profiles with food science and consumer insight.",
                },
                {
                  role: "Roasting & Operations",
                  text: "Freshly profile-roasted in-house, packed immediately to lock in aroma and freshness.",
                },
                {
                  role: "Customer Experience",
                  text: "Connecting with customers, understanding preferences, evolving with expectations.",
                },
              ].map((person, i) => {
                const { ref, visible } = useReveal(0.15, true);
                return (
                  <div
                    key={person.role}
                    ref={ref}
                    className={`group p-8 rounded-2xl border border-[#E7DCCD]/60 bg-white hover:border-[#C9953C]/50 ${reveal} hover:-translate-y-2 ${
                      visible ? visibleBase : ""
                    }`}
                    style={{ transitionDelay: `${i * 100}ms` }}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#EAD9C8] flex items-center justify-center text-[#8B5E3C] mb-4 group-hover:bg-[#C9953C] group-hover:text-white transition-colors">
                      <span className="text-[10px]">{String.fromCharCode(65 + i)}</span>
                    </div>
                    <h3 className="font-serif text-xl text-[#1A0E08] mb-2">{person.role}</h3>
                    <p className="text-[#4D3826] text-sm leading-6">{person.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── HOYYA ── */}
        <section className="py-20 sm:py-28 bg-[#FAF8F3] border-y border-[#E7DCCD]">
          <div className="mx-auto max-w-5xl px-6 sm:px-8 lg:px-12">
            <div className="grid gap-16 md:grid-cols-2 lg:gap-24 items-center">
              <div
                ref={useReveal().ref}
                className={`${base}`}
              >
                <div className="relative h-72 md:h-96 w-full rounded-3xl overflow-hidden border border-[#E7DCCD]/60 shadow-[0_20px_40px_rgba(26,14,8,0.10)]">
                  <Image
                    src="/images/DSC5479.webp"
                    alt="HOYYA instant tea, coffee and matcha premixes"
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-[#1A0E08]/20" />
                </div>
              </div>
              <div
                ref={useReveal(0.1).ref}
                className={`space-y-6 ${base}`}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C9953C]/40 bg-[#C9953C]/10 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C9953C]">
                  <CupSoda size={14} strokeWidth={1.5} aria-hidden="true" />
                  Introducing HOYYA
                </div>
                <h2 className="font-serif text-4xl md:text-5xl leading-tight tracking-[-0.03em] text-[#1A0E08]">
                  A New Way to Enjoy Everyday Beverages
                </h2>
                <p className="leading-7 text-[#4D3826] text-sm md:text-base mb-6">
                  Life is complicated. Your tea shouldn&apos;t be. As our
                  journey evolved, so did our vision. We wanted to make
                  thoughtfully crafted beverages more accessible, convenient
                  and enjoyable for everyone. This inspiration led to
                  <strong>HOYYA</strong>, our beverage innovation sub-brand.
                </p>
                <p className="leading-7 text-[#4D3826] text-sm md:text-base">
                  HOYYA brings together real tea, fruit and spices in
                  thoughtfully developed instant premixes, making it easier to
                  enjoy a refreshing and delicious cup wherever life takes you.
                </p>
                <div className="mt-8 space-y-3">
                  {[
                    { label: "Tea", items: "Green Tea · Black Tea · Milk Tea" },
                    { label: "Matcha", items: "Thoughtfully crafted matcha beverages" },
                    { label: "Protein Drinks", items: "Kesar and Chocolate blends" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-start gap-3">
                      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#C9953C] mt-0.5">
                        {item.label}
                      </span>
                      <span className="text-[#4D3826] text-sm leading-6">{item.items}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-6 leading-7 text-[#4D3826] text-sm md:text-base">
                  We believe in letting real ingredients speak for themselves.
                  Our formulations focus on authentic ingredients without added
                  artificial preservatives, colours or flavours, delivering
                  convenience without compromising on taste.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Philosophy ── */}
        <section className="py-20 sm:py-28 border-b border-[#E7DCCD]">
          <div className="mx-auto max-w-5xl px-6 sm:px-8 lg:px-12">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C9953C]/40 bg-[#C9953C]/10 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C9953C] mx-auto mb-6">
                <Leaf size={14} strokeWidth={1.5} aria-hidden="true" />
                Our Philosophy
              </div>
              <h2
                ref={useReveal().ref}
                className={`font-serif text-4xl md:text-5xl leading-tight tracking-[-0.03em] text-[#1A0E08] mb-8 ${base}`}
              >
                Thoughtfully Crafted, Naturally Inspired
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  title: "Quality First",
                  text: "Carefully selected ingredients and attention to detail at every stage.",
                },
                {
                  title: "Authenticity",
                  text: "Celebrating genuine ingredients and flavours rather than relying on artificial additions.",
                },
                {
                  title: "Thoughtful Innovation",
                  text: "Constantly exploring new ideas, combinations and beverage experiences.",
                },
                {
                  title: "Convenience",
                  text: "Making quality beverages easier to enjoy, wherever everyday life takes you.",
                },
                {
                  title: "Customer Happiness",
                  text: "Putting customer satisfaction at the heart of everything we do.",
                },
              ].map((item, i) => {
                const { ref, visible } = useReveal(0.15, true);
                return (
                  <div
                    key={item.title}
                    ref={ref}
                    className={`p-8 rounded-2xl border border-[#E7DCCD]/60 bg-white hover:border-[#C9953C]/50 ${reveal} hover:-translate-y-2 ${
                      visible ? visibleBase : ""
                    }`}
                    style={{ transitionDelay: `${i * 80}ms` }}
                  >
                    <h3 className="font-serif text-2xl text-[#1A0E08] mb-3">{item.title}</h3>
                    <p className="text-[#4D3826] text-sm leading-6">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Journey continues ── */}
        <section className="relative py-24 sm:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-[#1A0E08]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A0E08] to-[#1A0E08]/0" />
          <div className="relative z-10 mx-auto max-w-4xl px-6 sm:px-8 lg:px-12 text-center">
            <div
              ref={useReveal().ref}
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#C9953C]/40 bg-[#C9953C]/10 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C9953C] mx-auto mb-8 ${base}`}
            >
              Our Journey Continues
            </div>
            <h2
              className={`font-serif text-4xl md:text-5xl leading-tight tracking-[-0.03em] text-[#F7F0E6] mb-6 md:mb-8 ${base}`}
            >
              From our beginning in 2023 to our growing family of coffee,
              café and instant beverage experiences, we continue to explore,
              innovate and create with the same passion that started it all.
            </h2>
            <p className="max-w-xl mx-auto text-[#F7F0E6]/80 leading-7 text-sm md:text-base mb-10">
              We are grateful to everyone who has been part of our journey — our
              customers, partners, farmers and, above all, our dedicated team.
            </p>
            <p className="text-[#C9953C] text-sm font-semibold tracking-wider uppercase">
              Because for us, it&apos;s never just about what&apos;s in the cup. It&apos;s about
              the little moments, the experiences and the goodness we bring into
              everyday life.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
