import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, ArrowUpRight } from "lucide-react";
import { BRAND_INFO, HERO_HOTSPOTS, HERO_MODELS } from "../data/stallsData";

const MARQUEE_ITEMS = [
  "VIJAY BUFFET STALL MANUFACTURING",
  "IN-HOUSE HSG CNC FIBER LASER CUTTING",
  "304 GRADE STAINLESS STEEL COUNTERS",
  "CUSTOM LED CATERING NAME BOARDS",
  "COIMBATORE • 88258 35340",
  "TRUST = TRUST",
];

export default function HeroShowcase() {
  const [selectedModel, setSelectedModel] = useState(HERO_MODELS[0]);
  const [activeHotspot, setActiveHotspot] = useState(HERO_HOTSPOTS[0]);

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col justify-between bg-[#F4F5F7] pt-24 overflow-hidden"
    >
      {/* Subtle Studio Radial Spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.95) 0%, rgba(244,245,247,0.6) 55%, rgba(232,234,238,0.8) 100%)",
        }}
      />

      {/* Main Hero Grid */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-8 pt-4 pb-8 flex-1 flex flex-col justify-center">
        {/* Top Editorial Hairline Header (Clean Human-Crafted Layout) */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 border-b border-black/8 pb-3">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.95 }}
            className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B1A2B]"
          >
            <span className="h-2 w-2 rounded-full bg-[#C8102E]" />
            <span>Vijay Buffet Stall Manufacturing • Est. Coimbatore</span>
          </motion.div>

          <motion.a
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 1.0 }}
            href={BRAND_INFO.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] transition hover:text-[#8B1A2B]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#C8102E]" />
            <span>Neelikonampalayam, Coimbatore 641014</span>
          </motion.a>
        </div>

        {/* Center Headline + Interactive Stall Stage + Right Selector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left / Top Editorial Title */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 1.0 }}
            className="lg:col-span-4 space-y-4"
          >
            <h1 className="font-editorial text-4xl sm:text-5xl xl:text-6xl font-bold leading-[1.02] text-[#141416]">
              Custom Buffet Stalls,{" "}
              <span className="italic text-[#8B1A2B]">Built in</span>{" "}
              Coimbatore.
            </h1>
            <p className="text-sm sm:text-base text-[#52525B] leading-relaxed text-justify">
              2026–27 LED arch counters, 304-grade stainless steel live
              stations, and backlit catering name boards — laser-cut and
              TIG-welded directly at our factory.
            </p>

            {/* Active Hotspot Detail Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeHotspot.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl bg-white p-4 shadow-[0_10px_30px_rgba(0,0,0,0.06)] ring-1 ring-[#8B1A2B]/15"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C8102E]">
                    Build Specification
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#F5B800]" />
                </div>
                <h3 className="mt-1 text-sm font-bold text-[#141416]">
                  {activeHotspot.label}
                </h3>
                <p className="mt-1 text-xs text-[#52525B] leading-relaxed">
                  {activeHotspot.detail}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#stall-rail"
                className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#C8102E]/25 transition hover:bg-[#8B1A2B] hover:scale-[1.02]"
              >
                <span>Explore Stall Rail</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={BRAND_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#141416] ring-1 ring-black/10 transition hover:ring-[#8B1A2B]"
              >
                <span>WhatsApp Factory</span>
              </a>
            </div>
          </motion.div>

          {/* Center Interactive Stall Stage with Floating Hotspots */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 1.05 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-[2rem] bg-white p-2.5 shadow-[0_24px_70px_rgba(20,20,22,0.12)] ring-1 ring-black/5">
              <div className="relative h-full w-full overflow-hidden rounded-[1.5rem] bg-[#141416]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedModel.id}
                    initial={{
                      clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)",
                      scale: 1.07,
                    }}
                    animate={{
                      clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
                      scale: 1,
                    }}
                    exit={{
                      clipPath: "polygon(100% 0, 100% 0, 100% 100%, 100% 100%)",
                      opacity: 0.7,
                    }}
                    transition={{ duration: 0.55, ease: [0.77, 0, 0.175, 1] }}
                    className="h-full w-full"
                  >
                    <img
                      src={selectedModel.image}
                      alt={selectedModel.title}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Subtle Bottom Gradient Caption */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5 text-white">
                  <span className="inline-block rounded-full bg-[#F5B800] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#141416]">
                    {selectedModel.badge}
                  </span>
                  <h2 className="font-editorial mt-1.5 text-2xl font-bold leading-tight">
                    {selectedModel.title}
                  </h2>
                  <p className="text-xs text-white/80">{selectedModel.subtitle}</p>
                </div>

                {/* Floating Circular Hotspots */}
                {HERO_HOTSPOTS.map((spot, idx) => {
                  const isActive = activeHotspot.id === spot.id;
                  return (
                    <button
                      key={spot.id}
                      onClick={() => setActiveHotspot(spot)}
                      onMouseEnter={() => setActiveHotspot(spot)}
                      style={{ left: spot.x, top: spot.y }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none"
                      aria-label={spot.label}
                    >
                      <span
                        className={`absolute inset-0 rounded-full ${
                          isActive ? "bg-[#F5B800]" : "bg-white"
                        } opacity-45 animate-ping`}
                      />
                      <span
                        className={`relative flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-extrabold shadow-lg ring-2 transition-transform duration-200 group-hover:scale-110 ${
                          isActive
                            ? "bg-[#C8102E] text-white ring-[#F5B800] scale-110"
                            : "bg-white/95 text-[#141416] ring-white/60"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right Vertical Model Selector List (Exact Reel Pattern) */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 1.1 }}
            className="lg:col-span-3 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 no-scrollbar"
          >
            <p className="hidden lg:block text-[11px] font-bold uppercase tracking-[0.2em] text-[#71717A] mb-1">
              Select Flagship Model
            </p>
            {HERO_MODELS.map((model) => {
              const active = selectedModel.id === model.id;
              return (
                <button
                  key={model.id}
                  onClick={() => setSelectedModel(model)}
                  className={`flex min-w-[220px] lg:min-w-0 items-center gap-3 rounded-2xl p-2.5 text-left transition cursor-pointer ${
                    active
                      ? "bg-[#8B1A2B] text-white shadow-lg shadow-[#8B1A2B]/25"
                      : "bg-white text-[#141416] ring-1 ring-black/5 hover:ring-[#8B1A2B]/30"
                  }`}
                >
                  <img
                    src={model.image}
                    alt={model.title}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-white/20"
                  />
                  <div className="min-w-0">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        active ? "text-[#F5B800]" : "text-[#C8102E]"
                      }`}
                    >
                      {model.badge}
                    </span>
                    <p className="truncate text-xs font-bold mt-0.5">
                      {model.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Full-Width Dark Kinetic Marquee Ticker */}
      <div className="relative z-10 w-full bg-[#111111] py-3.5 text-white overflow-hidden border-y border-white/10">
        <div className="animate-marquee flex items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <div key={i} className="flex items-center gap-8 shrink-0">
              <span className="text-xs font-bold tracking-[0.22em] uppercase text-white/90">
                {item}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#F5B800]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
