import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { ARC_SHOWCASE_CARDS, BRAND_INFO } from "../data/stallsData";

export default function FannedArcCarousel() {
  const [activeIndex, setActiveIndex] = useState(2);
  const [hasPopped, setHasPopped] = useState(false);
  const [isSpread, setIsSpread] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false
  );

  const stageRef = useRef(null);
  const inView = useInView(stageRef, { once: true, amount: 0.3 });
  const total = ARC_SHOWCASE_CARDS.length;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Stage 1: Center card pops in -> Stage 2: Side cards suddenly spread out ("saratu-nu")
  useEffect(() => {
    if (!inView) return;
    const popTimer = setTimeout(() => setHasPopped(true), 80);
    const spreadTimer = setTimeout(() => setIsSpread(true), 520);
    return () => {
      clearTimeout(popTimer);
      clearTimeout(spreadTimer);
    };
  }, [inView]);

  // Stage 3: Slow automatic one-by-one cycling after spread completes
  useEffect(() => {
    if (!isSpread || isPaused) return;
    const interval = setInterval(() => {
      setActiveIndex((i) => (i + 1) % total);
    }, 3200);
    return () => clearInterval(interval);
  }, [isSpread, isPaused, total]);

  const prev = () => setActiveIndex((i) => (i - 1 + total) % total);
  const next = () => setActiveIndex((i) => (i + 1) % total);

  const activeCard = ARC_SHOWCASE_CARDS[activeIndex];

  return (
    <section
      id="arc-showcase"
      className="relative py-12 sm:py-16 bg-[#F4F5F7] overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="mx-auto max-w-7xl px-4 sm:px-8 text-center"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
          The Banquet Centerpiece
        </p>
        <h2 className="font-editorial mt-1.5 text-3xl sm:text-5xl font-bold tracking-tight text-[#141416]">
          Signature Stall <span className="italic text-[#8B1A2B]">Silhouettes.</span>
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#3F3F46] leading-relaxed">
          Every silhouette is argon TIG-welded, fiber-laser etched, and 24-hour
          LED tested before leaving our Coimbatore shop floor.
        </p>

        {/* Fanned 3D Card Arc Stage */}
        <div
          ref={stageRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative mx-auto mt-8 h-[340px] sm:h-[395px] max-w-5xl flex items-center justify-center"
        >
          {ARC_SHOWCASE_CARDS.map((card, idx) => {
            let offset = idx - activeIndex;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const abs = Math.abs(offset);
            const isVisible = abs <= (isMobile ? 2 : 3);
            const isCenter = offset === 0;

            // Before spread: all cards sit tucked behind center card; only center pops in
            const targetX = isSpread ? offset * (isMobile ? 76 : 135) : 0;
            const targetY = isSpread ? abs * abs * (isMobile ? 10 : 14) : 0;
            const targetRotate = isSpread ? offset * 7.5 : 0;
            const targetScale = !hasPopped
              ? 0.72
              : isCenter
                ? 1.05
                : isSpread
                  ? Math.max(0.72, 1 - abs * 0.11)
                  : 0.92;
            const targetOpacity = !hasPopped
              ? 0
              : isCenter
                ? 1
                : isSpread && isVisible
                  ? Math.max(0.38, 1 - abs * 0.22)
                  : 0;
            const zIndex = 20 - abs;

            return (
              <motion.div
                key={card.id}
                onClick={() => setActiveIndex(idx)}
                initial={{ x: 0, y: 20, rotate: 0, scale: 0.72, opacity: 0 }}
                animate={{
                  x: targetX,
                  y: targetY,
                  rotate: targetRotate,
                  scale: targetScale,
                  opacity: targetOpacity,
                  zIndex,
                }}
                whileHover={{
                  y: targetY - 10,
                  scale: isCenter ? 1.07 : targetScale + 0.04,
                }}
                transition={{
                  type: "spring",
                  stiffness: isSpread ? 230 : 300,
                  damping: isSpread ? 22 : 20,
                }}
                style={{ pointerEvents: isSpread && isVisible ? "auto" : isCenter ? "auto" : "none" }}
                className={`group absolute w-[210px] sm:w-[260px] aspect-[3/4] overflow-hidden rounded-3xl bg-[#141416] cursor-pointer transition-shadow duration-300 ${
                  isCenter
                    ? "ring-2 ring-[#F5B800]/85 shadow-[0_28px_65px_rgba(139,26,43,0.34)]"
                    : "shadow-[0_18px_42px_rgba(0,0,0,0.22)]"
                }`}
              >
                <div className="relative h-full w-full overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  {/* Sweeping Metallic Sheen on Hover */}
                  <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/18 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />

                  {isCenter && (
                    <span className="absolute top-3 right-3 rounded-full bg-[#F5B800] px-2.5 py-1 text-[11px] font-extrabold text-[#141416] shadow-md">
                      {card.price}
                    </span>
                  )}

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 text-left text-white">
                    {!isCenter && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#F5B800]">
                        {card.price}
                      </span>
                    )}
                    <p className="font-editorial text-lg sm:text-xl font-bold leading-tight">
                      {card.title}
                    </p>
                    {isCenter && (
                      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/75">
                        {card.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Active Card Info & Controls */}
        <div className="mt-6 flex flex-col items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCard.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="text-center"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C8102E]">
                {activeCard.subtitle}
              </p>
              <h3 className="font-editorial mt-1 text-3xl sm:text-4xl font-bold text-[#141416]">
                {activeCard.title}
              </h3>
            </motion.div>
          </AnimatePresence>

          {/* Active Card Dot Indicators */}
          <div className="mt-3 flex items-center gap-1.5">
            {ARC_SHOWCASE_CARDS.map((c, idx) => (
              <button
                key={c.id}
                onClick={() => setActiveIndex(idx)}
                aria-label={`Select ${c.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeIndex
                    ? "w-6 bg-[#8B1A2B]"
                    : "w-1.5 bg-[#141416]/20 hover:bg-[#8B1A2B]/50"
                }`}
              />
            ))}
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              onClick={prev}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#141416] shadow-sm ring-1 ring-black/10 transition hover:bg-[#8B1A2B] hover:text-white cursor-pointer"
              aria-label="Previous stall"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <a
              href={`${BRAND_INFO.whatsappUrl}?text=${encodeURIComponent(
                `Hi Vijay Buffet Stall! Please share details for "${activeCard.title}" (${activeCard.price}).`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#C8102E]/25 transition hover:bg-[#8B1A2B] hover:scale-105"
            >
              <span>Request Quote • {activeCard.price}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <button
              onClick={next}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#141416] shadow-sm ring-1 ring-black/10 transition hover:bg-[#8B1A2B] hover:text-white cursor-pointer"
              aria-label="Next stall"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
