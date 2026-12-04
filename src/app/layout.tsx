import type { Metadata } from "next";
import localFont from "next/font/local";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { UtmTracker } from "@/components/UtmTracker";
import "./globals.css";

const arimaMadurai = localFont({
  src: "../../public/fonts/arima-madurai-latin.woff2",
  weight: "400",
  variable: "--font-arima-madurai",
  display: "swap",
});

const playfairDisplay = localFont({
  src: "../../public/fonts/playfair-display-latin.woff2",
  weight: "400 900",
  variable: "--font-playfair-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bean Leaf Brew - Artisan Coffee, Bengaluru",
  description:
    "Specialty coffee roasted in small batches in Whitefield, Bengaluru. Shop single-origin beans, ground blends, and instant premix.",
  keywords: ["coffee", "specialty coffee", "Bengaluru", "artisan", "instant premix"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${arimaMadurai.variable} ${playfairDisplay.variable}`}>
      <head>
        <link rel="preload" as="image" href="/images/HB_03.webp" />
      </head>
      <body className="antialiased">
        <UtmTracker />
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
