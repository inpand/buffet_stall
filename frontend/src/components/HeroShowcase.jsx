import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { BRAND_INFO, HERO_MODELS } from "../data/stallsData";
import { useSiteData } from "../hooks/useSiteData";
import Stall3DStage from "./Stall3DStage";

const MARQUEE_ITEMS = [
  "VIJAY BUFFET STALL MANUFACTURING",
  "IN-HOUSE HSG CNC FIBER LASER CUTTING",
  "304 GRADE STAINLESS STEEL COUNTERS",
  "CUSTOM LED CATERING NAME BOARDS",
  "COIMBATORE • 88258 35340",
  "TRUST = TRUST",
];

export default function HeroShowcase() {
  const siteData = useSiteData();
  // DB slides carry numeric ids; map them to 3D model ids by title and append local models the DB lacks.
  const heroModels = (() => {
    // Slides that were retired from the 3D showcase (still present in an older database).
    const RETIRED_TITLES = ["Emerald Cart-Wheel Counter"];
    const slides = siteData?.hero_slides?.filter((sl) => !RETIRED_TITLES.includes(sl.title));
    if (!slides?.length) return HERO_MODELS;
    // The old crude "Royal Gold Jali" slide is superseded by the Royal Banquet Jali Buffet Line.
    const LEGACY_TITLES = { "Royal Gold Jali Buffet Counter": "banquet-line" };
    const mapped = slides.map((slide) => {
      const legacyId = LEGACY_TITLES[slide.title];
      if (legacyId) return HERO_MODELS.find((m) => m.id === legacyId);
      const local = HERO_MODELS.find((m) => m.title === slide.title);
      return local ? { ...slide, id: local.id } : slide;
    });
    const missing = HERO_MODELS.filter((m) => !mapped.some((s) => s.id === m.id));
    return [...mapped, ...missing];
  })();
  const [selectedModel, setSelectedModel] = useState(HERO_MODELS[0]);

  return (
    <section
      id="home"
      className="relative min-h-[90vh] lg:min-h-[94vh] flex flex-col justify-between bg-[#14080C] pt-24 sm:pt-28 lg:pt-30 overflow-hidden"
    >
      {/* Subtle Studio Radial Spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 70% 46%, rgba(150,30,50,0.60) 0%, rgba(78,18,32,0.55) 34%, rgba(26,10,16,0.92) 66%, #120609 100%), radial-gradient(circle at 70% 55%, rgba(245,184,0,0.14) 0%, transparent 42%)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-8 pt-3 pb-7 flex-1 flex flex-col justify-center">
        {/* Top Editorial Hairline Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 border-b border-white/10 pb-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.9 }}
            className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#F5B800]"
          >
            <span className="h-2 w-2 rounded-full bg-[#F5B800]" />
            <span>Vijay Buffet Stall Manufacturing • Est. Coimbatore</span>
          </motion.div>

          <motion.a
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.95 }}
            href={BRAND_INFO.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70 transition hover:text-[#F5B800]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#F5B800]" />
            <span>Neelikonampalayam, Coimbatore 641014</span>
          </motion.a>
        </div>

        {/* Asymmetric 5 + 7 Hero: Left Model Selectors, Right Live 3D Scratch-Build Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          {/* Left 5 Cols: Headline + CTAs + Stall Model Selector Cards */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.95 }}
            className="relative z-10 lg:col-span-5 space-y-4"
          >
            <h1 className="font-editorial text-4xl sm:text-5xl xl:text-[3.55rem] font-bold leading-[1.03] tracking-tight text-white">
              Custom Buffet Stalls,{" "}
              <span className="italic text-[#F5B800]">Built in</span>{" "}
              Coimbatore.
            </h1>

            <p className="text-sm sm:text-[15px] text-white/75 leading-relaxed text-justify">
              Choose a flagship stall below to watch it assemble in real time —
              from 18G lockable castors and certified SS 304 serving decks to
              in-house CNC laser-cut jali arches, warm IP65 LEDs, and brass
              chafing dishes.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <Link
                to="/stalls"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8102E] px-5 py-3 sm:py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#C8102E]/25 transition hover:bg-[#8B1A2B] hover:scale-[1.02]"
              >
                <span>Explore 24 Stalls</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/customizer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 px-5 py-3 sm:py-2.5 text-xs font-bold uppercase tracking-wider text-white ring-1 ring-white/25 backdrop-blur transition hover:ring-[#F5B800]"
              >
                <span>Build Custom Quote</span>
              </Link>
            </div>

            {/* Stall Type Selector Cards Moved to Left Side */}
            <div className="pt-1 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                Choose a Stall Type to Assemble in 3D
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {heroModels.map((model) => {
                  const active = selectedModel.id === model.id;
                  return (
                    <button
                      key={model.id}
                      onClick={() => setSelectedModel(model)}
                      className={`flex items-center gap-2.5 rounded-2xl p-2 text-left transition cursor-pointer ${
                        active
                          ? "bg-[#8B1A2B] text-white shadow-md shadow-[#8B1A2B]/25 ring-1 ring-[#F5B800]/50"
                          : "bg-white/[0.07] text-white ring-1 ring-white/10 backdrop-blur hover:ring-[#F5B800]/50"
                      }`}
                    >
                      <img
                        src={model.image}
                        alt={model.title}
                        className="h-11 w-11 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <span
                          className={`block text-[9px] font-bold uppercase tracking-wider truncate ${
                            "text-[#F5B800]"
                          }`}
                        >
                          {model.badge}
                        </span>
                        <p className="truncate text-[11px] font-bold">
                          {model.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right 7 Cols: Live Interactive 3D Stall Assembly Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 1.0 }}
            className="relative z-0 lg:col-span-7 lg:-ml-[18%] lg:-mr-[10vw]"
          >
            {/* Spotlight halo + floor glow behind the 3D stage */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 55%, rgba(245,184,0,0.20) 0%, rgba(245,184,0,0.06) 38%, transparent 65%)",
              }}
            />
            <div className="pointer-events-none absolute bottom-[12%] left-1/2 h-10 w-[70%] -translate-x-1/2 rounded-[50%] bg-black/60 blur-xl" />
            <Stall3DStage
              modelId={selectedModel.id}
              modelTitle={selectedModel.title}
              labelClassName="lg:left-[19%]"
            />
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
