import Link from "next/link";
import Image from "next/image";
import {
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandYoutube,
} from "@tabler/icons-react";
import { STOREFRONT_CATEGORIES, collectionHref } from "@/lib/storefrontCategories";

const shopLinks = STOREFRONT_CATEGORIES.map((category) => ({ label: category.name, href: collectionHref(category.slug) }));

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Footer() {
  return (
    <footer className="bg-[#1A0E08] text-[#F7F0E6]">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.25fr_1.4fr_0.75fr_1fr] lg:gap-12">
          <div>
            <Image
              src="/images/logo.png"
              alt="Bean Leaf Brew"
              width={144}
              height={144}
              quality={85}
              className="mb-5 h-32 w-32 object-contain"
            />
            <p className="max-w-sm text-sm leading-6 text-[#F7F0E6]/75">
              Small-batch coffee, roasted in Whitefield, Bengaluru.
            </p>
            <div className="mt-7">
              <h3
                id="footer-social-heading"
                className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d9eef1]"
              >
                Leave Us a Review
              </h3>
              <div className="flex items-center gap-4 text-[#F7F0E6]/75">
                <a
                  href="https://www.instagram.com/beanleafbrew?dmpr=MXMyNHU4eGtsZzA2aA%3D%3D&utm_source=qr"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9eef1]"
                >
                  <IconBrandInstagram aria-hidden="true" className="h-7 w-7" />
                </a>
                <a
                  href="https://www.linkedin.com/company/bean-leaf-brew/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9eef1]"
                >
                  <IconBrandLinkedin aria-hidden="true" className="h-7 w-7" />
                </a>
                <a
                  href="https://youtube.com/@beanleafbrew?si=zj2s1gilH6SeIAv0"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9eef1]"
                >
                  <IconBrandYoutube aria-hidden="true" className="h-7 w-7" />
                </a>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d9eef1]">
              Shop
            </h3>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-1">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-8 items-center text-sm text-[#F7F0E6]/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9eef1]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d9eef1]">
              Explore
            </h3>
            <ul className="space-y-1">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-8 items-center text-sm text-[#F7F0E6]/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9eef1]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d9eef1]">
              Get in touch
            </h3>
            <p className="text-sm font-semibold text-[#F7F0E6]">Bean Leaf Brew Cafe</p>
            <a
              href="https://maps.app.goo.gl/zsyJCfKn49sZ2YTc8?g_st=iw"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block text-sm leading-6 text-[#F7F0E6]/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9eef1]"
            >
              Essensai 067, Whitefield - Hoskote Rd, Ardendale, Kannamangala,
              Bengaluru, Karnataka 560115
            </a>
            <p className="mt-3 text-sm leading-6 text-[#F7F0E6]/65">
              Cafe hours: 10 AM - 10 PM
            </p>
            <a
              href="tel:7618784038"
              className="mt-1 inline-flex min-h-8 items-center text-sm text-[#F7F0E6]/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9eef1]"
            >
              Cafe: 7618784038
            </a>
            <div className="mt-4">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#d9eef1]">
                Website support
              </p>
              <a
                href="mailto:support@beanleafbrew.com"
                className="block min-h-8 break-all text-sm text-[#F7F0E6]/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9eef1]"
              >
                support@beanleafbrew.com
              </a>
              <a
                href="tel:+917022076555"
                className="block min-h-8 text-sm text-[#F7F0E6]/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9eef1]"
              >
                +91 70220 76555
              </a>
              <a
                href="tel:+918123273344"
                className="block min-h-8 text-sm text-[#F7F0E6]/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d9eef1]"
              >
                +91 81232 73344
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-5 text-xs text-[#F7F0E6]/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Bean Leaf Brew LLP. All rights reserved.</p>
          <p>Roasted with care in Bengaluru.</p>
        </div>
      </div>
    </footer>
  );
}
