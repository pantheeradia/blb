import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Hero } from "@/components/home/Hero";
import ShopByCategory from "@/components/home/ShopByCategory";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { BrandStory } from "@/components/home/BrandStory";
import { Testimonials } from "@/components/home/Testimonials";
import { PartnerMarquee } from "@/components/home/PartnerMarquee";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getAllProducts, getFeaturedProducts } from "@/lib/products";
import { INSTANT_PREMIX_CATEGORY } from "@/lib/instantPremixOptions";
import { DEFAULT_HERO_CONFIG, getHeroConfig } from "@/lib/hero";

export default async function HomePage() {
  const [allFeatured, allCatalog, heroConfig] = await Promise.all([
    getFeaturedProducts().catch(() => []),
    getAllProducts().catch(() => []),
    getHeroConfig().catch(() => DEFAULT_HERO_CONFIG),
  ]);
  // Instant Premix is removed from the public shop entirely, so it should
  // never surface on the homepage either (category rail or bestsellers).
  const featured = allFeatured.filter((product) => product.category !== INSTANT_PREMIX_CATEGORY);
  const catalog = allCatalog.filter((product) => product.category !== INSTANT_PREMIX_CATEGORY);
  const featuredIds = new Set(featured.map((product) => product.id));
  const additions = catalog
    .filter((product) => !featuredIds.has(product.id) && product.inStock && product.images.some(Boolean))
    .sort((a, b) => Number(["ground-coffee", "whole-bean"].includes(b.category)) - Number(["ground-coffee", "whole-bean"].includes(a.category)))
    .slice(0, 3);
  const bestsellers = [...featured, ...additions];

  return (
    <>
      <Nav />
      <CartDrawer />
      <main data-gentle-motion>
        <Hero config={heroConfig} />
        <ScrollReveal className="category-reveal"><ShopByCategory /></ScrollReveal>
        <ScrollReveal><FeaturedProducts products={bestsellers} /></ScrollReveal>
        <ScrollReveal><BrandStory /></ScrollReveal>
        <ScrollReveal><Testimonials /></ScrollReveal>
        <ScrollReveal><PartnerMarquee /></ScrollReveal>
      </main>
      <Footer />
    </>
  );
}
