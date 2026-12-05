import Link from "next/link";
import { MapPin } from "lucide-react";
import { LoadingImage as Image } from "@/components/LoadingImage";

export function BrandStory() {
  return (
    <section className="relative overflow-hidden bg-beige py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div className="reveal-on-scroll relative">
            <div className="relative h-80 overflow-hidden rounded-xl md:h-[400px]">
              <Image
                src="/images/hero-image.jpeg"
                alt="Bean Leaf Brew barista"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </div>

          <div className="reveal-on-scroll reveal-on-scroll-late">
            <p className="mb-4 text-[10px] uppercase tracking-[0.2em] text-lilac">
              Our Story
            </p>
            <h2 className="mb-6 font-serif text-4xl leading-tight text-espresso-brown md:text-5xl">
              Born in Whitefield,
              <br />
              Brewed with Purpose.
            </h2>
            <p className="mb-4 text-espresso-brown/85 text-sm leading-relaxed">
              We source directly from award-winning estates in Coorg and Chikmagalur,
              Karnataka — grown at elevations of 3,100 to 4,000 ft. Every batch is
              freshly profile-roasted in-house using state-of-the-art technology.
            </p>
            <p className="mb-8 text-espresso-brown/85 text-sm leading-relaxed">
              No middlemen. No stale stock. Just coffee that&apos;s honest and alive —
              packed immediately after roasting to lock in the aroma and freshness
              you deserve.
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                href="/about"
                className="border-b border-lilac pb-0.5 text-xs uppercase tracking-widest text-lilac transition-opacity hover:opacity-80"
              >
                Read our story
              </Link>
              <Link
                href="https://maps.app.goo.gl/zsyJCfKn49sZ2YTc8?g_st=iw"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-b border-lilac pb-0.5 text-xs uppercase tracking-widest text-lilac"
              >
                <MapPin size={14} aria-hidden="true" />
                Find BLB Near You
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
