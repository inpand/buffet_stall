import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import TopBrandBanner from "../components/TopBrandBanner";
import HeroShowcase from "../components/HeroShowcase";
import AboutHomeSection from "../components/AboutHomeSection";
import StallRailSection from "../components/StallRailSection";
import FannedArcCarousel from "../components/FannedArcCarousel";
import ClientReviewsSection from "../components/ClientReviewsSection";
import { HomeStoryBanner } from "../components/BrandStoryFooter";

export default function HomePage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <TopBrandBanner />
      <HeroShowcase />
      <AboutHomeSection />
      <StallRailSection />
      <div className="bg-white pb-10 text-center">
        <Link
          to="/stalls"
          className="inline-flex items-center gap-2 rounded-full bg-[#141416] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-[#8B1A2B]"
        >
          <span>View All Models &amp; Engineering Specs</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
      <FannedArcCarousel />
      <ClientReviewsSection />
      <HomeStoryBanner />
    </motion.div>
  );
}
