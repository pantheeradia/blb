"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import {
  Bean,
  Coffee,
  CupSoda,
  Droplets,
  Heart,
  Leaf,
  Sparkles,
  Sprout,
  Star,
  Store,
  TreePine,
  Users,
  type LucideIcon,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type StoryPanel = {
  id: string;
  title: string[];
  theme: string;
  doodles: LucideIcon[];
  content: ReactNode;
  aside?: ReactNode;
};

const panels: StoryPanel[] = [
  {
    id: "who-we-are",
    title: ["A LITTLE", "GOODNESS", "IN EVERY SIP"],
    theme: "story-panel--copper",
    doodles: [Bean, Coffee, Leaf],
    content: (
      <>
        <p>
          Every great journey begins with a simple idea. Ours began in 2023
          with a vision to create better beverage experiences through quality
          ingredients, thoughtful craftsmanship and everyday convenience.
        </p>
        <p>
          We believe what goes into your cup matters just as much as the
          experience of enjoying it. Our purpose is to make everyday moments
          more delightful with authentic ingredients, distinctive flavours and
          uncompromising quality.
        </p>
      </>
    ),
    aside: (
      <p className="story-panel-signoff">
        Bean Leaf Brew. Made for Your Everyday Moments.
      </p>
    ),
  },
  {
    id: "roots",
    title: ["THREE DECADES", "OF EXPERIENCE"],
    theme: "story-panel--ink",
    doodles: [TreePine, Leaf, Heart],
    content: (
      <>
        <p>
          Behind Bean Leaf Brew is our founder, <strong>Arun Pantheeradi</strong>,
          a food technology and operations management professional with over
          three decades of experience across global food and beverage
          companies, including Nestlé and FrieslandCampina.
        </p>
        <p>
          His journey across industries, cultures and food traditions shaped
          our approach to product development, quality and innovation. With a
          deep understanding of food science and consumer preferences, he
          envisioned a brand bringing together authentic ingredients,
          exceptional taste and convenience.
        </p>
      </>
    ),
    aside: <p className="story-panel-signoff">Founder, Bean Leaf Brew</p>,
  },
  {
    id: "coffee",
    title: ["COFFEE IS", "WHERE IT BEGAN"],
    theme: "story-panel--cream",
    doodles: [Bean, Coffee, Sprout],
    content: (
      <>
        <p>
          We source high-quality coffee beans from sustainable farms in
          Chikkamagaluru, Karnataka, a region renowned for its rich
          coffee-growing heritage. We carefully select each coffee for its
          distinctive flavour, freshness and character.
        </p>
        <p>
          From freshly roasted coffee and roast and ground blends to
          traditional South Indian Filter Coffee decoction, our range reflects
          our passion for quality, consistency and the art of brewing. Every
          blend brings you closer to the experience of good coffee.
        </p>
      </>
    ),
    aside: (
      <Link
        href="/shop?category=whole-bean#catalog"
        className="story-panel-link"
      >
        Discover our coffee
        <span aria-hidden="true">↗</span>
      </Link>
    ),
  },
  {
    id: "cafe",
    title: ["A PLACE TO", "COME TOGETHER"],
    theme: "story-panel--gold",
    doodles: [Store, CupSoda, Users],
    content: (
      <>
        <p>
          At our café and experience centre in Whitefield, Bengaluru, we bring
          our love for coffee, tea and innovative beverages closer to our
          customers. It is a place to discover new flavours, enjoy thoughtfully
          prepared drinks and experience the world of Bean Leaf Brew.
        </p>
        <p>
          More importantly, it helps us connect with customers, understand
          their preferences and keep evolving with their expectations.
        </p>
      </>
    ),
    aside: (
      <Link href="/contact#location" className="story-panel-link">
        Find us in Whitefield
        <span aria-hidden="true">↗</span>
      </Link>
    ),
  },
  {
    id: "people",
    title: ["MADE BY", "PASSIONATE PEOPLE"],
    theme: "story-panel--roast",
    doodles: [Users, Heart, Sprout],
    content: (
      <>
        <p>
          Great products come from passionate people working towards a shared
          vision. Our team brings expertise, creativity and commitment to
          sourcing, product development, roasting, operations and customer
          experience.
        </p>
        <p>
          Their collaborative work supports consistent quality and timely
          fulfilment. Every satisfied customer reflects the people and passion
          behind our brand. Our team drives us forward, one cup at a time.
        </p>
      </>
    ),
    aside: (
      <ul className="story-panel-list story-panel-list--roles">
        <li>Sourcing</li>
        <li>Product development</li>
        <li>Roasting</li>
        <li>Operations</li>
        <li>Customer experience</li>
      </ul>
    ),
  },
  {
    id: "hoyya",
    title: ["EVERYDAY", "BEVERAGES", "MADE EASY"],
    theme: "story-panel--latte",
    doodles: [CupSoda, Droplets, Sparkles],
    content: (
      <>
        <p>
          Life is complicated. Your tea shouldn&apos;t be. Our evolving vision
          led to HOYYA, our beverage innovation sub-brand, created to make
          thoughtfully crafted drinks more accessible, convenient and
          enjoyable.
        </p>
        <p>
          HOYYA brings together real tea, fruit and spices in carefully
          developed instant premixes. Our formulations focus on authentic
          ingredients without added artificial preservatives, colours or
          flavours.
        </p>
        <p>
          At your desk, on the road or between plans, just add water or milk
          and make it HOYYA.
        </p>
      </>
    ),
    aside: (
      <ul className="story-panel-list">
        <li>
          <strong>Tea</strong>
          <span>Green Tea, Black Tea and Milk Tea blends</span>
        </li>
        <li>
          <strong>Matcha</strong>
          <span>Thoughtfully crafted matcha beverages</span>
        </li>
        <li>
          <strong>Protein drinks</strong>
          <span>Kesar and Chocolate blends</span>
        </li>
      </ul>
    ),
  },
  {
    id: "philosophy",
    title: ["THOUGHTFULLY", "CRAFTED"],
    theme: "story-panel--paper",
    doodles: [Leaf, Star, Heart],
    content: (
      <p>
        Whether it is freshly brewed coffee, traditional filter coffee
        decoction or a refreshing cup of HOYYA, our philosophy remains the
        same.
      </p>
    ),
    aside: (
      <ul className="story-panel-list story-panel-list--values">
        <li>
          <strong>Quality First</strong>
          <span>Careful ingredients and attention at every stage.</span>
        </li>
        <li>
          <strong>Authenticity</strong>
          <span>Genuine ingredients and flavours.</span>
        </li>
        <li>
          <strong>Thoughtful Innovation</strong>
          <span>New ideas and beverage experiences.</span>
        </li>
        <li>
          <strong>Convenience</strong>
          <span>Quality drinks, wherever life takes you.</span>
        </li>
        <li>
          <strong>Customer Happiness</strong>
          <span>Customer satisfaction at the heart of what we do.</span>
        </li>
      </ul>
    ),
  },
  {
    id: "journey",
    title: ["GOODNESS", "IN EVERY", "MOMENT"],
    theme: "story-panel--ink",
    doodles: [Coffee, Sparkles, Sprout],
    content: (
      <>
        <p>
          From our beginning in 2023 to our growing family of coffee, café and
          instant beverage experiences, we continue to explore, innovate and
          create with the same passion that started it all.
        </p>
        <p>
          We are grateful to everyone who has been part of our journey: our
          customers, partners, farmers and, above all, our dedicated team.
        </p>
        <p>
          For us, it is never just about what is in the cup. It is about the
          little moments, the experiences and the goodness we bring into
          everyday life.
        </p>
      </>
    ),
    aside: (
      <div className="story-panel-signoff">
        <p>BEAN LEAF BREW &amp; HOYYA</p>
        <span>A Little Goodness in Every Sip.</span>
        <span>Made for Your Everyday Moments.</span>
        <Link href="/shop" className="story-panel-link">
          Explore the shop
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    ),
  },
];

export function AboutStoryScroll() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;

    let context: gsap.Context | undefined;

    const setup = () => {
      context?.revert();
      context = undefined;
      root.classList.remove("story-scroll-enhanced");

      context = gsap.context(() => {
        const panels = gsap.utils.toArray<HTMLElement>(
          ".story-scroll-panel",
          stage
        );
        const openingContent = gsap.utils.toArray<HTMLElement>(
          ".story-panel-heading, .story-panel-bottom",
          panels[0]
        );

        root.classList.add("story-scroll-enhanced");
        gsap.fromTo(
          openingContent,
          { autoAlpha: 0, y: 48 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            delay: 0.1,
            stagger: 0.15,
            ease: "power3.out",
            clearProps: "transform,opacity,visibility",
          }
        );

        gsap.set(panels.slice(1), {
          yPercent: 108,
          rotation: 5,
          transformOrigin: "left bottom",
        });

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            pin: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * (panels.length - 1)}`,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        panels.slice(1).forEach((panel, index) => {
          const position = index;
          timeline
            .to(
              panel,
              {
                yPercent: 0,
                rotation: 0,
                duration: 1,
                ease: "none",
              },
              position
            )
            .to(
              panels[index],
              {
                yPercent: -4,
                scale: 0.94,
                rotation: -2,
                opacity: 0.72,
                duration: 1,
                ease: "none",
              },
              position
            );
        });
      }, root);

      ScrollTrigger.refresh();
    };

    setup();

    return () => {
      context?.revert();
      root.classList.remove("story-scroll-enhanced");
    };
  }, []);

  return (
    <div ref={rootRef} className="story-scroll-root" aria-label="Our story">
      <div ref={stageRef} className="story-scroll-stage">
        {panels.map((panel, index) => {
          const Heading = index === 0 ? "h1" : "h2";
          const headingId = `story-panel-${panel.id}-heading`;

          return (
            <div className="story-panel-frame" key={panel.id}>
              <article
                className={`story-scroll-panel ${panel.theme}`}
                style={{ zIndex: index + 1 }}
                aria-labelledby={headingId}
              >
                <div aria-hidden="true" className="story-panel-doodles">
                  {panel.doodles.map((Doodle, doodleIndex) => (
                    <Doodle
                      className="story-panel-doodle"
                      key={`${panel.id}-${doodleIndex}`}
                      strokeWidth={1.25}
                    />
                  ))}
                </div>
                <div
                  aria-hidden="true"
                  className="story-panel-doodles story-panel-doodles--left"
                >
                  {panel.doodles.slice(0, 2).map((Doodle, doodleIndex) => (
                    <Doodle
                      className="story-panel-doodle"
                      key={`${panel.id}-left-${doodleIndex}`}
                      strokeWidth={1.25}
                    />
                  ))}
                </div>
                <div className="story-panel-content">
                  <div className="story-panel-heading">
                    <Heading id={headingId} className="story-panel-title">
                      {panel.title.map((line) => (
                        <span className="story-panel-title-line" key={line}>
                          {line}
                        </span>
                      ))}
                    </Heading>
                  </div>
                  <div className="story-panel-bottom">
                    <div className="story-panel-copy">{panel.content}</div>
                    {panel.aside && (
                      <aside className="story-panel-aside">{panel.aside}</aside>
                    )}
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>
    </div>
  );
}
