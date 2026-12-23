import { motion } from "framer-motion";
import { Phone, MessageCircle, Navigation, ArrowDown, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { BRAND_INFO } from "../data/stallsData";

export default function TopBrandBanner() {
  return (
    <section
      aria-label="Vijay Ad's & Buffet Stall Profile Banner"
      className="relative bg-gradient-to-b from-[#FAF7F2] via-[#F4F5F7] to-[#EDE9E3] pt-24 sm:pt-28 pb-10 overflow-hidden"
    >
      {/* Subtle Warm Gold Top Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 10%, rgba(245,184,0,0.16) 0%, rgba(139,26,43,0.06) 45%, transparent 75%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-4xl px-3 sm:px-6">
        {/* Bright Top-Half Illuminated Stall Banner Image */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-[220px] sm:h-[300px] w-full overflow-hidden rounded-3xl sm:rounded-[2rem] border border-black/10 bg-white shadow-[0_20px_50px_rgba(20,20,22,0.12)]"
        >
          <img
            src="/images/stalls/banquet_line.png"
            alt="Vijay Buffet Stall Illuminated Banquet Showcase"
            className="h-full w-full object-cover object-center brightness-105 contrast-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

          {/* Top-Right Studio Pill */}
          <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8B1A2B] backdrop-blur-md ring-1 ring-black/10 shadow-sm">
            <Sparkles className="h-3 w-3 text-[#F5B800]" />
            <span>Coimbatore • Direct Factory</span>
          </div>
        </motion.div>

        {/* Overlapping Centered Vijay Ad's Logo + Bright White Identity Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto -mt-12 sm:-mt-14 max-w-xl rounded-3xl bg-white px-4 sm:px-7 pt-14 sm:pt-16 pb-6 text-center shadow-[0_20px_55px_rgba(20,20,22,0.12)] ring-1 ring-black/8"
        >
          {/* Centered Overlapping Circular Vijay Ad's Badge */}
          <div className="absolute -top-12 sm:-top-14 left-1/2 -translate-x-1/2 flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full bg-white p-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.16)] ring-4 ring-[#F5B800] overflow-hidden">
            <img
              src="/images/vijay-ads.png"
              alt="Vijay Ad's & Buffet Stall Logo"
              className="h-full w-full object-contain rounded-full"
            />
          </div>

          <p className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-[#8B1A2B]">
            Vijay Ad’s &amp; Buffet Stall Manufacturing
          </p>
          <h2 className="font-editorial mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-[#141416]">
            Vijay <span className="italic text-[#8B1A2B]">Ad’s</span>
          </h2>
          <p className="mt-1 text-xs text-[#52525B]">
            Custom 304 SS &amp; Illuminated Catering Counters • Neelikonampalayam, Coimbatore
          </p>

          {/* 4 Quick-Action Tiles (Call, WhatsApp, Instagram, Directions) */}
          <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3">
            <a
              href={`tel:+91${BRAND_INFO.phone}`}
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-[#8B1A2B] py-3 px-1 text-white shadow-md shadow-[#8B1A2B]/25 transition hover:bg-[#C8102E] hover:-translate-y-0.5"
            >
              <Phone className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-[11px] font-bold">Call</span>
            </a>

            <a
              href={`${BRAND_INFO.whatsappUrl}?text=${encodeURIComponent(
                "Hello Vijay Ad's & Buffet Stall! I would like to inquire about custom buffet stalls."
              )}`}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-[#F4F5F7] py-3 px-1 text-[#141416] ring-1 ring-black/8 transition hover:bg-emerald-50 hover:ring-emerald-300 hover:-translate-y-0.5"
            >
              <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
              <span className="text-[11px] font-bold">WhatsApp</span>
            </a>

            <a
              href={BRAND_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-[#F4F5F7] py-3 px-1 text-[#141416] ring-1 ring-black/8 transition hover:bg-pink-50 hover:ring-pink-300 hover:-translate-y-0.5"
            >
              <svg className="h-4 w-4 sm:h-5 sm:w-5 text-pink-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              <span className="text-[11px] font-bold">Instagram</span>
            </a>

            <a
              href={BRAND_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-[#F4F5F7] py-3 px-1 text-[#141416] ring-1 ring-black/8 transition hover:bg-amber-50 hover:ring-[#F5B800] hover:-translate-y-0.5"
            >
              <Navigation className="h-4 w-4 sm:h-5 sm:w-5 text-[#8B1A2B]" />
              <span className="text-[11px] font-bold">Directions</span>
            </a>
          </div>

          {/* Primary Inquire CTA + Scroll into 3D Hero */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F5B800] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#141416] shadow-md transition hover:bg-[#ffd038] hover:scale-[1.03]"
            >
              <span>Inquire Now</span>
            </Link>
            <a
              href="#home"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-black/15 bg-[#F4F5F7] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#141416] transition hover:border-[#8B1A2B] hover:text-[#8B1A2B]"
            >
              <span>3D Showcase</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
