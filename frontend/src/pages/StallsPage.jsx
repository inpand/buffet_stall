import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, MessageCircle, ShieldCheck, Layers } from "lucide-react";
import { BRAND_INFO, STALL_CATALOG, STALL_CATEGORIES } from "../data/stallsData";

export default function StallsPage() {
  const [activeCat, setActiveCat] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedStall, setSelectedStall] = useState(null);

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

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-[#F4F5F7] pt-24 pb-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8102E]">
              Complete Factory Catalog
            </p>
            <h1 className="font-editorial mt-2 text-4xl sm:text-5xl lg:text-6xl font-bold text-[#141416]">
              All 24 Stalls &{" "}
              <span className="italic text-[#8B1A2B]">LED Name Boards.</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#52525B]">
              Every counter is fabricated in-house at our Coimbatore workshop using
              16–18G stainless steel, HSG CNC fiber-laser jali panels, and IP65
              waterproof LEDs.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Mughal, 304 SS, Name board..."
              className="w-full rounded-full bg-white py-3 pl-11 pr-4 text-xs font-medium text-[#141416] shadow-sm ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-7">
          {STALL_CATEGORIES.map((cat) => {
            const isActive = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCat(cat.id)}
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

        {/* Grid of All Matching Stalls */}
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
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((stall, idx) => (
                <motion.div
                  key={stall.id}
                  layout
                  initial={{ opacity: 0, y: -28, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{
                    type: "spring",
                    stiffness: 185,
                    damping: 20,
                    delay: (idx % 3) * 0.06,
                  }}
                  whileHover={{ y: -6 }}
                  onClick={() => setSelectedStall(stall)}
                  className="group cursor-pointer overflow-hidden rounded-3xl bg-white p-3 shadow-[0_12px_32px_rgba(0,0,0,0.06)] ring-1 ring-black/5 transition-shadow hover:shadow-[0_22px_50px_rgba(139,26,43,0.16)]"
                >
                  <div className="relative aspect-[4/3.6] overflow-hidden rounded-2xl bg-[#141416]">
                    <img
                      src={stall.image}
                      alt={stall.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-[#8B1A2B]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                      {stall.tag}
                    </span>
                    <span className="absolute bottom-3 right-3 rounded-full bg-[#F5B800] px-3 py-1 text-xs font-extrabold text-[#141416] shadow">
                      {stall.price}
                    </span>
                  </div>

                  <div className="px-2 pt-3.5 pb-2 space-y-2">
                    <h2 className="font-editorial text-2xl font-bold text-[#141416] leading-snug">
                      {stall.title}
                    </h2>
                    <p className="text-xs text-[#52525B]">{stall.specs}</p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F5F7] px-2.5 py-1 text-[10px] font-semibold text-[#141416]">
                        <ShieldCheck className="h-3 w-3 text-[#8B1A2B]" />
                        {stall.grade}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F5F7] px-2.5 py-1 text-[10px] font-semibold text-[#141416]">
                        <Layers className="h-3 w-3 text-[#D4AF37]" />
                        {stall.capacity}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Quick-View Modal */}
      <AnimatePresence>
        {selectedStall && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedStall(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl grid grid-cols-1 sm:grid-cols-2"
            >
              <button
                onClick={() => setSelectedStall(null)}
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-[#C8102E] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="aspect-square sm:aspect-auto bg-[#141416]">
                <img
                  src={selectedStall.image}
                  alt={selectedStall.title}
                  className="h-full w-full object-cover"
                />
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
                      <strong>Steel & Grade:</strong> {selectedStall.grade}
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
