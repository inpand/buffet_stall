import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X, MessageCircle, Eye } from "lucide-react";
import { BRAND_INFO, STALL_CATALOG, STALL_CATEGORIES } from "../data/stallsData";

export default function StallRailSection() {
  const [activeCat, setActiveCat] = useState("all");
  const [selectedStall, setSelectedStall] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const railRef = useRef(null);

  const filtered =
    activeCat === "all"
      ? STALL_CATALOG
      : STALL_CATALOG.filter((item) => item.category === activeCat);

  const scrollRail = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  // Active smooth auto-glide (pauses on hover, modal open, or reduced-motion)
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || isPaused || selectedStall) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frameId;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (rail.scrollWidth > rail.clientWidth + 4) {
        rail.scrollLeft += dt * 42;
        if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2) {
          rail.scrollLeft = 0;
        }
      }
      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [isPaused, selectedStall, activeCat]);

  return (
    <section
      id="stall-rail"
      className="relative py-12 sm:py-16 bg-white overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Clean Minimal Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
              Crafted For Real Catering Teams
            </p>
            <h2 className="font-editorial mt-1.5 text-3xl sm:text-5xl font-bold tracking-tight text-[#141416]">
              Featured <span className="italic text-[#8B1A2B]">Stalls.</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#3F3F46] leading-relaxed">
              From 2026–27 illuminated wedding arches to heavy-duty SS 304 live
              counters and backlit catering name boards — engineered modular for
              fast mandapam setup.
            </p>
          </div>

          {/* Category Filter Pills + Arrows */}
          <div className="flex flex-wrap items-center gap-2">
            {STALL_CATEGORIES.map((cat) => {
              const isActive = activeCat === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCat(cat.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? "text-white"
                      : "bg-[#F4F5F7] text-[#141416] hover:bg-[#e7e8ec]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="railCategoryPill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#C8102E]"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}

            <div className="hidden sm:flex items-center gap-1.5 ml-2">
              <button
                onClick={() => scrollRail(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F5F7] text-[#141416] transition hover:bg-[#8B1A2B] hover:text-white cursor-pointer"
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => scrollRail(1)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F5F7] text-[#141416] transition hover:bg-[#8B1A2B] hover:text-white cursor-pointer"
                aria-label="Scroll right"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Full-Bleed Edge-to-Edge Active Card Track (Zero Left/Right White Gap) */}
      <motion.div
        ref={railRef}
        layout
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        className="flex gap-5 overflow-x-auto px-3 sm:px-5 pb-6 pt-3 no-scrollbar"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((stall) => (
            <motion.div
              key={stall.id}
              layout
              initial={{ opacity: 0, y: 36, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.15 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{
                type: "spring",
                stiffness: 220,
                damping: 18,
              }}
              whileHover={{ y: -10, scale: 1.02 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setSelectedStall(stall)}
              className="group relative w-[265px] sm:w-[295px] shrink-0 cursor-pointer overflow-hidden rounded-3xl bg-[#F4F5F7] p-2.5 ring-1 ring-black/5 transition-all duration-300 ease-out hover:bg-gradient-to-br hover:from-[#8B1A2B] hover:via-[#731323] hover:to-[#4A0A18] hover:ring-2 hover:ring-[#F5B800]/80 hover:shadow-[0_24px_48px_-12px_rgba(139,26,43,0.45)]"
            >
              {/* Sweeping Metallic Light Sheen */}
              <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full z-20" />

              <div className="relative aspect-[4/4.2] overflow-hidden rounded-2xl bg-[#141416]">
                <img
                  src={stall.image}
                  alt={stall.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-85" />

                <span className="absolute top-3 left-3 rounded-full bg-[#8B1A2B]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm ring-1 ring-white/15 transition-colors duration-300 group-hover:bg-[#141416]/85 group-hover:text-[#F5B800]">
                  {stall.tag}
                </span>

                {/* Hover Quick-View Pill */}
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#141416] shadow-md opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                  <Eye className="h-3 w-3 text-[#8B1A2B]" />
                  <span>Quick View</span>
                </span>

                <span className="absolute bottom-3 right-3 rounded-full bg-[#F5B800] px-2.5 py-1 text-xs font-extrabold text-[#141416] shadow-md transition-transform duration-300 group-hover:scale-105">
                  {stall.price}
                </span>
              </div>

              <div className="relative z-10 px-2 pt-3 pb-2">
                <h3 className="font-editorial text-xl font-bold text-[#141416] leading-snug truncate transition-colors duration-300 group-hover:text-white">
                  {stall.title}
                </h3>
                <p className="mt-1 text-xs text-[#52525B] line-clamp-1 transition-colors duration-300 group-hover:text-white/80">
                  {stall.specs}
                </p>
              </div>

              {/* Bottom Gold Progress Bar */}
              <div className="absolute bottom-0 inset-x-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#F5B800] via-[#fde047] to-[#F5B800] transition-transform duration-300 ease-out group-hover:scale-x-100" />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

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
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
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
                    `Hello Vijay Buffet Stall Manufacturing! I am interested in "${selectedStall.title}" (${selectedStall.price}). Please share full dimensions and customization options.`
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
    </section>
  );
}
