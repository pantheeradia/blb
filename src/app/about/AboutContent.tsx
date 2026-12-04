import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import { AboutStoryScroll } from "./AboutStoryScroll";

export default function AboutContent() {
  return (
    <>
      <Nav />
      <CartDrawer />
      <main
        className="about-story min-h-screen bg-white text-[#1A0E08]"
      >
        <AboutStoryScroll />
      </main>
      <Footer />
    </>
  );
}
