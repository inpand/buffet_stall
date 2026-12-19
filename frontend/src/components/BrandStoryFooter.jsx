import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import { BRAND_INFO } from "../data/stallsData";

const CURRENT_YEAR = new Date().getFullYear();

const STORY_STATS = [
  { value: "24+", label: "Signature Models" },
  { value: "SS 304", label: "Food-Grade Steel" },
  { value: "HSG", label: "In-House Fiber Laser" },
  { value: "24 Hr", label: "LED Burn-In Tested" },
];

const QUICK_LINKS = [
  { label: "Home", to: "/" },
  { label: "Stall Catalog (24)", to: "/stalls" },
  { label: "3-Craft Customizer", to: "/customizer" },
  { label: "Our Engineering", to: "/craft" },
  { label: "Contact & Factory", to: "/contact" },
];

const PRODUCT_LINES = [
  "2026–27 LED Buffet Stalls",
  "Mughal & Royal Arch Counters",
  "304 SS Live & Theme Carts",
  "Backlit Catering Name Boards",
  "HSG CNC Laser Jali Panels",
];

export function HomeStoryBanner() {
  return (
    <section
      id="our-story"
      className="relative py-12 sm:py-16 text-white overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #6B0F2B 0%, #8B1A2B 48%, #C8102E 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 85% 20%, #F5B800 0%, transparent 45%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4 text-left">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#F5B800]"
          >
            Coimbatore to South India
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06]"
          >
            Built for Heavy Service.{" "}
            <span className="font-editorial italic font-semibold text-[#F5B800]">
              Finished for Grandeur.
            </span>
          </motion.h2>

          <p className="text-sm text-white/85 leading-relaxed text-justify max-w-2xl">
            Powered by in-house HSG CNC fiber-laser cutting, argon TIG/MIG
            steel fabrication, and 2D/3D custom signage design — delivering
            wedding &amp; catering buffet stalls across Tamil Nadu &amp; South
            India. <strong className="text-[#F5B800]">Trust = Trust.</strong>
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/craft"
              className="inline-flex items-center gap-2 rounded-full bg-[#F5B800] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#141416] shadow-md transition hover:scale-105"
            >
              <span>Explore Our Engineering</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white ring-1 ring-white/25 transition hover:bg-white/25"
            >
              <span>Visit Coimbatore Factory</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
          {STORY_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white/10 p-4 backdrop-blur-md ring-1 ring-white/15"
            >
              <p className="font-editorial text-3xl sm:text-4xl font-bold text-[#F5B800]">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/85">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function BrandStoryFooter() {
  return (
    <footer className="bg-[#141416] text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 py-12">
        {/* Traditional 4-Column Manufacturing Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Col 1: Brand & About */}
          <div className="lg:col-span-4 space-y-3.5">
            <div className="flex items-center gap-3">
              <img
                src="/images/vijay-ads.png"
                alt="Vijay Ad's & Buffet Stall Logo"
                className="h-[74px] w-[84px] shrink-0 rounded-xl bg-white object-contain p-1 shadow-md"
              />
              <div>
                <h3 className="font-editorial text-xl font-bold text-white leading-tight">
                  {BRAND_INFO.name}
                </h3>
                <p className="text-[11px] text-[#F5B800] font-semibold tracking-wider uppercase mt-0.5">
                  {BRAND_INFO.tagline}
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed text-justify">
              Coimbatore’s dedicated buffet stall &amp; commercial catering
              counter manufacturer — combining certified SS 304 fabrication,
              in-house HSG CNC fiber-laser cutting, and IP65 LED branding for
              weddings &amp; banquets across South India.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={BRAND_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#141416] transition hover:brightness-110"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white ring-1 ring-white/15 transition hover:bg-[#8B1A2B]"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                <span>Instagram</span>
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B800]">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs text-zinc-300">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="transition hover:text-[#F5B800]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Product Lines */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B800]">
              What We Build
            </h4>
            <ul className="space-y-2 text-xs text-zinc-300">
              {PRODUCT_LINES.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-[#C8102E]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Coimbatore Workshop & Hours */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B800]">
              Coimbatore Workshop
            </h4>
            <div className="space-y-2.5 text-xs text-zinc-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#F5B800] mt-0.5" />
                <p className="leading-relaxed">
                  {BRAND_INFO.address}
                  <span className="block text-[11px] text-zinc-500 mt-0.5">
                    Plus Code: {BRAND_INFO.plusCode}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F5B800]" />
                <a
                  href={`tel:${BRAND_INFO.phone}`}
                  className="font-bold text-white hover:text-[#F5B800]"
                >
                  {BRAND_INFO.phoneFormatted}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#F5B800]" />
                <span>Mon – Sat: 9:00 AM – 8:00 PM</span>
              </div>

              <Link
                to="/contact"
                className="inline-flex items-center gap-1 pt-1 text-[11px] font-bold uppercase tracking-wider text-[#F5B800] hover:underline"
              >
                <span>View Workshop Map &amp; Directions</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-400">
          <p>
            © {CURRENT_YEAR} {BRAND_INFO.name}. All rights reserved. | Crafted
            by{" "}
            <a
              href="https://www.inpand.com/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#F5B800] underline-offset-4 hover:underline"
            >
              Inpand Technologies
            </a>
          </p>
          <p className="text-zinc-500">
            Certified SS 304 • HSG CNC Laser Cutting • Pan-South India Dispatch
          </p>
        </div>
      </div>
    </footer>
  );
}
