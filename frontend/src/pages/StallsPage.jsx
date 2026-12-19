import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Search,
  X,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { BRAND_INFO, STALL_CATALOG, STALL_CATEGORIES } from "../data/stallsData";
import StallCatalogBook from "../components/StallCatalogBook";

export default function StallsPage() {
  const [catalogStalls, setCatalogStalls] = useState(STALL_CATALOG);
  const [activeCat, setActiveCat] = useState("all");
  const [query, setQuery] = useState("");
  const [tornOutStall, setTornOutStall] = useState(null);

  useEffect(() => {
    fetch("/api/stalls")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.stalls) && data.stalls.length > 0) {
          setCatalogStalls(data.stalls);
        }
      })
      .catch(() => {
        // Fallback to static STALL_CATALOG when PHP backend is offline
      });
  }, []);

  const filtered = catalogStalls.filter((item) => {
    const matchCat = activeCat === "all" || item.category === activeCat;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.specs.toLowerCase().includes(q) ||
      item.grade.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const tornIdx = tornOutStall
    ? filtered.findIndex((s) => s.id === tornOutStall.id)
    : -1;

  const cycleTornModal = (dir) => {
    if (filtered.length === 0 || tornIdx === -1) return;
    const nextIdx = (tornIdx + dir + filtered.length) % filtered.length;
    setTornOutStall(filtered[nextIdx]);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="relative min-h-screen overflow-hidden bg-white pt-28 sm:pt-32 pb-16"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 40% at 50% 42%, rgba(245,184,0,0.14), transparent 70%), radial-gradient(ellipse 50% 40% at 8% 6%, rgba(139,26,43,0.07), transparent 70%), radial-gradient(ellipse 45% 40% at 95% 75%, rgba(245,184,0,0.09), transparent 70%), linear-gradient(180deg, #ffffff 0%, #fbf7f0 60%, #ffffff 100%)",
      }}
    >
      <div className="stalls-sparkles pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C8102E]" />
            <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#C8102E]">
              Coimbatore Factory Lookbook
            </p>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C8102E]" />
          </div>
          <h1 className="font-editorial mt-3 text-4xl sm:text-6xl font-bold tracking-tight text-[#141416]">
            Stall Catalog{" "}
            <span className="italic text-[#8B1A2B]">
              Lookbook.
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#3F3F46] leading-relaxed">
            Unlock the crimson brass-clasp catalogue, turn through parchment
            pages, and tap any page to pull out full specifications.
          </p>

          {/* Quick facts */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {[
              [`${catalogStalls.length}`, "Designs"],
              ["304", "Food-grade SS"],
              ["10–14", "Days dispatch"],
              ["Pan-South", "India delivery"],
            ].map(([big, small]) => (
              <div
                key={small}
                className="flex items-baseline gap-1.5 rounded-full border border-[#8B1A2B]/15 bg-white px-4 py-1.5 shadow-sm"
              >
                <span className="font-editorial text-base font-bold text-[#8B1A2B]">
                  {big}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#52525B]">
                  {small}
                </span>
              </div>
            ))}
          </div>

          {/* Search */}
          <div className="relative mt-6 w-full max-w-md">
            <Search className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 h-4 w-4 text-[#8B1A2B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
              }}
              placeholder="Search Mughal, 304 SS, Name board..."
              className="w-full rounded-full border border-black/10 bg-white py-3 pl-12 pr-5 text-sm font-medium text-[#141416] placeholder:text-[#71717A] shadow-[0_8px_26px_rgba(20,20,22,0.08)] focus:outline-none focus:border-[#8B1A2B] focus:ring-2 focus:ring-[#8B1A2B]/25"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {STALL_CATEGORIES.map((cat) => {
              const isActive = activeCat === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCat(cat.id);
                  }}
                  className={`relative rounded-full px-5 py-2 text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? "text-white"
                      : "border border-black/10 bg-white text-[#141416] shadow-sm hover:border-[#8B1A2B]/40 hover:bg-[#fbf3f4]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="catalogCatPill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#8B1A2B] to-[#C8102E] shadow-[0_6px_20px_rgba(200,16,46,0.3)]"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* PAGE-FLIP ROYAL BOOK STAGE */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-black/10 bg-white p-12 text-center shadow-sm">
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
          <StallCatalogBook
            stalls={filtered}
            onSelectStall={setTornOutStall}
            activeCategoryLabel={
              STALL_CATEGORIES.find((c) => c.id === activeCat)?.label
            }
          />
        )}

        {/* Bottom Custom Build CTA Strip */}
        <div
          className="relative overflow-hidden rounded-3xl border border-[#F5B800]/35 p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-[0_18px_44px_rgba(139,26,43,0.28)]"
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
              Configure your exact length (6 ft – 16 ft), steel grade, and LED
              system in our live 3D Customizer.
            </p>
          </div>
          <Link
            to="/customizer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#F5B800] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#141416] shadow transition hover:scale-105"
          >
            <span>Open 3D Customizer</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Torn-Out Full-Page Detail Popup Modal */}
      <AnimatePresence>
        {tornOutStall && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTornOutStall(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              key={tornOutStall.id}
              initial={{ opacity: 0, scale: 0.78, y: 45, rotate: -3 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.82, y: 30, rotate: 2 }}
              transition={{ type: "spring", stiffness: 230, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl bg-[#F4E6CC] shadow-[0_32px_90px_rgba(0,0,0,0.45)] ring-2 ring-[#F5B800]/60 grid grid-cols-1 md:grid-cols-12"
            >
              <div className="pointer-events-none absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#8B1A2B] via-[#F5B800] to-[#8B1A2B]" />

              <button
                onClick={() => setTornOutStall(null)}
                className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#C8102E] cursor-pointer"
                aria-label="Close page popup"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="md:col-span-7 relative bg-[#141416] min-h-[260px] sm:min-h-[420px]">
                <img
                  src={tornOutStall.image}
                  alt={tornOutStall.title}
                  className="h-full w-full object-cover"
                />
                {filtered.length > 1 && (
                  <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    <button
                      onClick={() => cycleTornModal(-1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white hover:bg-[#8B1A2B] cursor-pointer"
                      aria-label="Previous stall"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => cycleTornModal(1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white hover:bg-[#8B1A2B] cursor-pointer"
                      aria-label="Next stall"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
                <div className="space-y-4">
                  <span className="inline-block rounded-full bg-[#8B1A2B] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    {tornOutStall.tag}
                  </span>

                  <h3 className="font-editorial text-3xl font-bold text-[#2B1707] leading-tight">
                    {tornOutStall.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#3D2610] leading-relaxed text-justify">
                    {tornOutStall.specs}. Fabricated in-house at Vijay Buffet
                    Stall Manufacturing, Coimbatore with argon TIG-welded
                    hygienic joints and 24-hour LED burn-in testing.
                  </p>

                  <div className="space-y-2 rounded-2xl bg-[#FAF2E3] p-4 ring-1 ring-[#9C7430]/25 text-xs text-[#2B1707]">
                    <p>
                      <strong>Steel &amp; Grade:</strong> {tornOutStall.grade}
                    </p>
                    <p>
                      <strong>Capacity &amp; Setup:</strong>{" "}
                      {tornOutStall.capacity}
                    </p>
                    <p>
                      <strong>Dispatch:</strong> 10–14 Days • Pan-South India
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#FAF2E3] p-4 ring-1 ring-[#9C7430]/25">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E491B]">
                      Factory-Direct Starting Price
                    </span>
                    <p className="font-editorial text-3xl font-bold text-[#8B1A2B]">
                      {tornOutStall.price}
                    </p>
                  </div>
                </div>

                <a
                  href={`${BRAND_INFO.whatsappUrl}?text=${encodeURIComponent(
                    `Hello Vijay Buffet Stall Manufacturing! I am interested in "${tornOutStall.title}" (${tornOutStall.price} • ${tornOutStall.grade}). Please share dimensions and delivery details.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#C8102E] px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#8B1A2B]"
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
