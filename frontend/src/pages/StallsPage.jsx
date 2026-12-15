import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Search,
  X,
  MessageCircle,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { BRAND_INFO, STALL_CATALOG, STALL_CATEGORIES } from "../data/stallsData";

const CATEGORY_BRIEFS = {
  all: {
    eyebrow: "Complete 24-Model Lineup",
    summary:
      "Every counter and backlit name board is fabricated in-house at Coimbatore using 16–18G stainless steel, HSG CNC fiber-laser jali, and IP65 LEDs.",
    highlights: ["Certified SS 304", "HSG CNC Laser Cut", "Pan-South India Dispatch"],
  },
  "2026_2027": {
    eyebrow: "Latest Banquet Series",
    summary:
      "Our newest 12 ft to 20 ft modular buffet lines featuring swan arches, pergola pillars, and warm-gold geometric rings for grand receptions.",
    highlights: ["12 ft – 20 ft Spans", "6–10 Chafing Dishes", "Modular Lock Frame"],
  },
  premium: {
    eyebrow: "Signature Arch & Theme Stalls",
    summary:
      "Handcrafted Mughal archways, emerald cart-wheel live counters, and mirror-gold banquet setups designed to anchor luxury wedding halls.",
    highlights: ["Mughal & Floral Jali", "Mirror Gold Acrylic", "360° Lockable Castors"],
  },
  name_board: {
    eyebrow: "Custom Catering Identity",
    summary:
      "High-brightness 12V backlit acrylic and CNC metal name boards tailored with your catering brand name, logo, and phone number.",
    highlights: ["12V Waterproof LEDs", "Plug & Play SMPS", "Custom Logo Etching"],
  },
  workshop: {
    eyebrow: "Live Counters & Raw Craft",
    summary:
      "Heavy-duty 304 SS live dosa/chaat stations and 24-hour burn-in tested LED front aprons straight from our Neelikonampalayam shop floor.",
    highlights: ["16G SS 304 Deck", "Argon TIG Welded", "24-Hr LED Burn-In"],
  },
};

export default function StallsPage() {
  const [activeCat, setActiveCat] = useState("all");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState("gallery");
  const [selectedStall, setSelectedStall] = useState(null);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  const filtered = STALL_CATALOG.filter((item) => {
    const matchCat = activeCat === "all" || item.category === activeCat;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.specs.toLowerCase().includes(q) ||
      item.grade.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  useEffect(() => {
    if (filtered.length <= 1) return;
    const timer = setInterval(() => {
      setSpotlightIdx((i) => (i + 1) % filtered.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [filtered.length]);

  const activeBrief = CATEGORY_BRIEFS[activeCat] || CATEGORY_BRIEFS.all;
  const spotlightItem = filtered.length > 0 ? filtered[spotlightIdx % filtered.length] : null;

  const selectedIdx = selectedStall
    ? filtered.findIndex((s) => s.id === selectedStall.id)
    : -1;

  const cycleModal = (dir) => {
    if (filtered.length === 0 || selectedIdx === -1) return;
    const nextIdx = (selectedIdx + dir + filtered.length) % filtered.length;
    setSelectedStall(filtered[nextIdx]);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="min-h-screen bg-[#F4F5F7] pt-24 pb-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 space-y-7">
        {/* Header + Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 20 }}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
              Coimbatore Factory Catalog
            </p>
            <h1 className="font-editorial mt-1.5 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#141416]">
              Stalls &amp;{" "}
              <span className="italic text-[#8B1A2B]">LED Name Boards.</span>
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 20 }}
            className="flex items-center gap-2.5 w-full lg:w-auto"
          >
            <div className="relative flex-1 lg:w-72">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Mughal, 304 SS, Name board..."
                className="w-full rounded-full bg-white py-2.5 pl-11 pr-4 text-xs font-medium text-[#141416] shadow-sm ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]"
              />
            </div>

            <div className="flex items-center rounded-full bg-white p-1 ring-1 ring-black/10 shadow-sm">
              <button
                onClick={() => setViewMode("gallery")}
                className={`rounded-full p-2 transition cursor-pointer ${
                  viewMode === "gallery"
                    ? "bg-[#8B1A2B] text-white"
                    : "text-[#52525B] hover:text-[#141416]"
                }`}
                aria-label="Gallery view"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`rounded-full p-2 transition cursor-pointer ${
                  viewMode === "list"
                    ? "bg-[#8B1A2B] text-white"
                    : "text-[#52525B] hover:text-[#141416]"
                }`}
                aria-label="Spec index view"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {STALL_CATEGORIES.map((cat) => {
            const isActive = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCat(cat.id);
                  setSpotlightIdx(0);
                }}
                className={`relative rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? "text-white"
                    : "bg-white text-[#141416] ring-1 ring-black/5 hover:bg-[#e7e8ec]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="catalogCatPill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#C8102E] shadow-md shadow-[#C8102E]/25"
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Animated Category Spotlight Banner */}
        <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-sm ring-1 ring-black/5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCat}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.3 }}
              className="lg:col-span-7 space-y-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B1A2B]">
                  {activeBrief.eyebrow}
                </span>
                <motion.span
                  key={filtered.length}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="rounded-full bg-[#8B1A2B] px-2.5 py-0.5 text-[10px] font-bold text-white"
                >
                  {filtered.length} {filtered.length === 1 ? "Model" : "Models"}
                </motion.span>
              </div>
              <p className="text-xs sm:text-sm text-[#3F3F46] leading-relaxed text-justify">
                {activeBrief.summary}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {activeBrief.highlights.map((hl) => (
                  <span
                    key={hl}
                    className="rounded-full bg-[#F4F5F7] px-3.5 py-1.5 text-[11px] font-semibold text-[#141416] ring-1 ring-black/5"
                  >
                    {hl}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {spotlightItem && (
            <div
              onClick={() => setSelectedStall(spotlightItem)}
              className="lg:col-span-5 relative aspect-[16/9] overflow-hidden rounded-2xl bg-[#141416] cursor-pointer group ring-1 ring-black/10"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={spotlightItem.id}
                  initial={{
                    clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)",
                    scale: 1.08,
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
                    src={spotlightItem.image}
                    alt={spotlightItem.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </motion.div>
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-4 flex items-end justify-between text-white">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#F5B800]">
                    Featured • {spotlightItem.price}
                  </span>
                  <p className="font-editorial text-xl font-bold leading-tight">
                    {spotlightItem.title}
                  </p>
                </div>
                <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                  View
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Full-Bleed Dark Studio Gallery Tiles (Zero White Borders, Frosted Hover Drawer) */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center ring-1 ring-black/5">
            <p className="font-editorial text-2xl font-bold text-[#141416]">
              No stalls matched “{query}”
            </p>
            <button
              onClick={() => {
                setQuery("");
                setActiveCat("all");
              }}
              className="mt-4 rounded-full bg-[#8B1A2B] px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className={
              viewMode === "gallery"
                ? "grid grid-cols-1 md:grid-cols-12 gap-5"
                : "grid grid-cols-1 gap-3"
            }
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((stall, idx) => {
                const pattern = idx % 4;
                const colSpan =
                  pattern === 0
                    ? "md:col-span-7"
                    : pattern === 1
                      ? "md:col-span-5"
                      : pattern === 2
                        ? "md:col-span-5"
                        : "md:col-span-7";
                const heightCls =
                  pattern === 0 || pattern === 3
                    ? "h-[330px] sm:h-[380px]"
                    : "h-[330px] sm:h-[380px]";

                const flyFrom =
                  idx % 2 === 0
                    ? { opacity: 0, x: -65, y: 24, rotate: -5, scale: 0.9 }
                    : { opacity: 0, x: 65, y: 24, rotate: 5, scale: 0.9 };

                return viewMode === "gallery" ? (
                  <motion.div
                    key={stall.id}
                    layout
                    initial={flyFrom}
                    whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ type: "spring", stiffness: 165, damping: 18 }}
                    onClick={() => setSelectedStall(stall)}
                    className={`${colSpan} ${heightCls} group relative cursor-pointer overflow-hidden rounded-[1.85rem] bg-[#141416] shadow-[0_18px_45px_rgba(0,0,0,0.14)] ring-1 ring-black/10 hover:ring-2 hover:ring-[#F5B800]`}
                  >
                    {/* Edge-to-Edge Full-Bleed Photo */}
                    <img
                      src={stall.image}
                      alt={stall.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                    />

                    {/* Top Floating Glass Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-black/55 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white backdrop-blur-md ring-1 ring-white/15">
                        {stall.tag}
                      </span>
                      <span className="rounded-full bg-[#F5B800] px-3.5 py-1 text-xs font-extrabold text-[#141416] shadow-md">
                        {stall.price}
                      </span>
                    </div>

                    {/* Bottom Frosted Glass Drawer that Expands on Hover */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-5 pt-14 text-white transition-all duration-300">
                      <div className="flex items-end justify-between gap-4">
                        <div className="min-w-0">
                          <h2 className="font-editorial text-2xl sm:text-3xl font-bold leading-tight truncate">
                            {stall.title}
                          </h2>
                          <p className="mt-1 text-xs text-white/80 line-clamp-1">
                            {stall.specs}
                          </p>
                        </div>

                        <span className="shrink-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition group-hover:bg-[#C8102E] group-hover:scale-110">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>

                      {/* Revealed Spec Strip on Hover */}
                      <div className="mt-0 max-h-0 overflow-hidden opacity-0 transition-all duration-300 group-hover:mt-3 group-hover:max-h-16 group-hover:opacity-100 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold text-[#F5B800] backdrop-blur-md">
                          {stall.grade}
                        </span>
                        <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                          {stall.capacity}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={stall.id}
                    layout
                    initial={{ opacity: 0, x: -24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ type: "spring", stiffness: 200, damping: 22 }}
                    whileHover={{ x: 6 }}
                    onClick={() => setSelectedStall(stall)}
                    className="group cursor-pointer rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-black/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition hover:ring-[#8B1A2B]/40"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-editorial text-2xl font-bold text-[#8B1A2B]/40 w-8 shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <img
                        src={stall.image}
                        alt={stall.title}
                        loading="lazy"
                        className="h-16 w-24 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#C8102E]">
                          {stall.tag}
                        </span>
                        <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#141416] truncate">
                          {stall.title}
                        </h2>
                        <p className="text-xs text-[#52525B] truncate">
                          {stall.grade} • {stall.capacity}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-center shrink-0">
                      <span className="font-editorial text-2xl font-bold text-[#8B1A2B]">
                        {stall.price}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#141416] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white transition group-hover:bg-[#C8102E]">
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Bottom Custom Build CTA Strip */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-lg"
          style={{
            background:
              "linear-gradient(135deg, #6B0F2B 0%, #8B1A2B 55%, #C8102E 100%)",
          }}
        >
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F5B800]">
              Custom Sizes &amp; Branding
            </p>
            <h3 className="font-editorial text-2xl sm:text-3xl font-bold">
              Need a Custom Span or Catering Logo Board?
            </h3>
            <p className="text-xs text-white/85">
              Configure your exact length (6 ft – 20 ft), steel grade, and LED
              system in our 3-Craft Customizer.
            </p>
          </div>
          <Link
            to="/customizer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#F5B800] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#141416] shadow transition hover:scale-105"
          >
            <span>Open Customizer</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>

      {/* Quick-View Modal with Prev/Next Stall Navigation */}
      <AnimatePresence>
        {selectedStall && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedStall(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              key={selectedStall.id}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl grid grid-cols-1 sm:grid-cols-2"
            >
              <button
                onClick={() => setSelectedStall(null)}
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-[#C8102E] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-square sm:aspect-auto bg-[#141416]">
                <img
                  src={selectedStall.image}
                  alt={selectedStall.title}
                  className="h-full w-full object-cover"
                />
                {filtered.length > 1 && (
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                    <button
                      onClick={() => cycleModal(-1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#8B1A2B] cursor-pointer"
                      aria-label="Previous stall"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => cycleModal(1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#8B1A2B] cursor-pointer"
                      aria-label="Next stall"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="p-6 flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F5F7] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8B1A2B]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
                    {selectedStall.tag}
                  </span>
                  <h3 className="font-editorial mt-3 text-3xl font-bold text-[#141416]">
                    {selectedStall.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#52525B] leading-relaxed">
                    {selectedStall.specs}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs text-[#141416]">
                    <p>
                      <strong>Steel &amp; Grade:</strong> {selectedStall.grade}
                    </p>
                    <p>
                      <strong>Capacity:</strong> {selectedStall.capacity}
                    </p>
                  </div>

                  <div className="mt-5 rounded-2xl bg-[#F4F5F7] p-3.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                      Factory-Direct Starting Estimate
                    </span>
                    <p className="text-2xl font-extrabold text-[#8B1A2B]">
                      {selectedStall.price}
                    </p>
                  </div>
                </div>

                <a
                  href={`${BRAND_INFO.whatsappUrl}?text=${encodeURIComponent(
                    `Hello Vijay Buffet Stall Manufacturing! I am interested in "${selectedStall.title}" (${selectedStall.price} • ${selectedStall.grade}). Please share dimensions and delivery details.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#C8102E] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#8B1A2B]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
