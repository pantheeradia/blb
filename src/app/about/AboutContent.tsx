import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import TimelineBlock01 from "@/components/ui/timeline-01";

export default function AboutContent() {
  return (
    <>
      <Nav />
      <CartDrawer />
      <main data-gentle-motion className="min-h-screen bg-white pt-24 text-[#1A0E08]">
        <TimelineBlock01 />
      </main>
      <Footer />
      <div id="story-end" aria-hidden="true" />
    </>
  );
}
