import Link from "next/link";
import Image from "next/image";
import {
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandYoutube,
} from "@tabler/icons-react";
import { STOREFRONT_CATEGORIES, collectionHref } from "@/lib/storefrontCategories";

// Footer-only trims: drop Gifting/Merchandise from this list and shorten the
// Liquid Coffee Concentrate label, without touching the shared category
// names used elsewhere (nav dropdown, shop filters, etc).
const FOOTER_SHOP_LABEL_OVERRIDES: Record<string, string> = {
  "filter-coffee-decoction": "Liquid coffee",
};
const shopLinks = STOREFRONT_CATEGORIES.filter((category) => !["gifting", "merchandise-accessories"].includes(category.slug))
  .map((category) => ({ label: FOOTER_SHOP_LABEL_OVERRIDES[category.slug] ?? category.name, href: collectionHref(category.slug) }));

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Footer() {
  return (
    <footer className="bg-espresso-brown text-beige">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_0.85fr_1.1fr] lg:gap-12">
          <div>
            <Image
              src="/images/logo.png"
              alt="Bean Leaf Brew"
              width={144}
              height={144}
              quality={85}
              className="mb-5 h-32 w-32 object-contain"
            />
            <div className="mt-7">
              <h3
                id="footer-social-heading"
                className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-lilac-light"
              >
                Get In Touch
              </h3>
              {/* Each icon sits in a 44px tap target around a 28px icon, so
                  the icon itself is visually indented ~8px from the box's
                  edge. Pull the row left by that amount so the first icon
                  lines up flush with the heading text above it. */}
              <div className="-ml-2 flex items-center gap-2 text-beige/75">
                <a
                  href="https://www.instagram.com/beanleafbrew?dmpr=MXMyNHU4eGtsZzA2aA%3D%3D&utm_source=qr"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:text-lilac-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-light"
                >
                  <IconBrandInstagram aria-hidden="true" className="h-7 w-7" />
                </a>
                <a
                  href="https://www.linkedin.com/company/bean-leaf-brew/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:text-lilac-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-light"
                >
                  <IconBrandLinkedin aria-hidden="true" className="h-7 w-7" />
                </a>
                <a
                  href="https://youtube.com/@beanleafbrew?si=zj2s1gilH6SeIAv0"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:text-lilac-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-light"
                >
                  <IconBrandYoutube aria-hidden="true" className="h-7 w-7" />
                </a>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-lilac-light">
              Shop
            </h3>
            <ul className="space-y-1">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-8 items-center text-sm text-beige/75 transition-colors hover:text-lilac-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-lilac-light">
              Useful Links
            </h3>
            <ul className="space-y-1">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-8 items-center text-sm text-beige/75 transition-colors hover:text-lilac-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-beige">Bean Leaf Brew Cafe</p>
            <p className="mt-2 text-sm leading-6 text-beige/75">
              Bean Leaf Brew LLP
              <br />
              Prime square, Unit - 303, Third floor, Whitefield main road, Bangalore 560066 Karnataka India
            </p>
            <a
              href="tel:7618784038"
              className="mt-1 inline-flex min-h-8 items-center text-sm text-beige/75 transition-colors hover:text-lilac-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-light"
            >
              Cafe: 7618784038
            </a>
            <div className="mt-4">
              <a
                href="mailto:support@beanleafbrew.com"
                className="block min-h-8 break-all text-sm text-beige/75 transition-colors hover:text-lilac-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-light"
              >
                support@beanleafbrew.com
              </a>
              <a
                href="tel:+917022076555"
                className="block min-h-8 text-sm text-beige/75 transition-colors hover:text-lilac-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-light"
              >
                +91 70220 76555
              </a>
              <a
                href="tel:+918123273344"
                className="block min-h-8 text-sm text-beige/75 transition-colors hover:text-lilac-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-light"
              >
                +91 81232 73344
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-beige/15 pt-5 text-xs text-beige/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Bean Leaf Brew LLP. All rights reserved.</p>
          <p>Roasted with care in Bengaluru.</p>
        </div>
      </div>
    </footer>
  );
}
