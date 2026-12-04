export interface StorefrontCategory {
  slug: string;
  name: string;
  icon: "beans" | "coffee" | "tea" | "protein" | "matcha" | "concentrate" | "gift" | "merchandise";
  image?: string;
  comingSoon?: boolean;
}

// Keep existing coffee slugs so saved product links and inventory remain valid.
export const STOREFRONT_CATEGORIES: StorefrontCategory[] = [
  { slug: "whole-bean", name: "Whole beans", icon: "beans", image: "/images/front-page-whole-bean.png" },
  { slug: "ground-coffee", name: "Roasted & Ground Coffee", icon: "coffee", image: "/images/front-page-ground-coffee.png" },
  { slug: "hoyya-tea", name: "HOYYA Tea", icon: "tea", image: "/images/front-page-hoyya-tea.png" },
  { slug: "hoyya-protein", name: "HOYYA Protein", icon: "protein", image: "/images/front-page-hoyya-protein.png" },
  { slug: "hoyya-matcha", name: "HOYYA Matcha", icon: "matcha", image: "/images/front-page-hoyya-matcha.png" },
  { slug: "filter-coffee-decoction", name: "Coffee Concentrate", icon: "concentrate", image: "/images/coffee-concentrate-category.jpeg" },
  { slug: "gifting", name: "Gifting", icon: "gift", image: "/images/gifting-category.webp" },
  { slug: "merchandise-accessories", name: "Merchandise", icon: "merchandise", image: "/images/merchandise-category.webp" },
];

export function collectionHref(slug: string) {
  return `/shop?category=${encodeURIComponent(slug)}#catalog`;
}
