import type { Metadata } from "next";
import { preload } from "react-dom";
import FAQ from "@/components/FAQ";
import Features from "@/components/Features";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Reviews from "@/components/Reviews";
import PhotosPreview from "@/components/photos/PhotosPreview";
// import Pricing from "@/components/Pricing";
import Services from "@/components/Services";
import TemplatesGrid from "@/components/TemplatesGrid";
import TrustStrip from "@/components/TrustStrip";
import VideosPreview from "@/components/videos/VideosPreview";
import { HERO_POSTER_SRC } from "@/lib/hero";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ path: "/" });

export default function Home() {
  // Hero is a Client Component; preload the poster from this Server Component
  // so LCP does not wait on the hero JS chunk. Must match Hero's unoptimized src.
  preload(HERO_POSTER_SRC, {
    as: "image",
    type: "image/webp",
    fetchPriority: "high",
  });

  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero />
        <TrustStrip />
        <TemplatesGrid />
        <VideosPreview />
        <PhotosPreview />
        <Reviews />
        <Features />
        {/* <Pricing /> */}
        {/* test */}
        <Services />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
