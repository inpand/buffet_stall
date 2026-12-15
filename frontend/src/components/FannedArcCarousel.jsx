import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { ARC_SHOWCASE_CARDS, BRAND_INFO } from "../data/stallsData";

export default function FannedArcCarousel() {
  const [activeIndex, setActiveIndex] = useState(2);
  const total = ARC_SHOWCASE_CARDS.length;

  const prev = () => setActiveIndex((i) => (i - 1 + total) % total);
  const next = () => setActiveIndex((i) => (i + 1) % total);

  const activeCard = ARC_SHOWCASE_CARDS[activeIndex];

  return (
    <section
      id="arc-showcase"
      className="relative py-12 sm:py-16 bg-[#F4F5F7] overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8102E]">
          Signature Silhouettes
        </p>
        <h2 className="font-editorial mt-2 text-4xl sm:text-5xl lg:text-6xl font-bold text-[#141416]">
          Signature Stall <span className="italic text-[#8B1A2B]">Silhouettes.</span>
        </h2>

        {/* Fanned 3D Card Arc Stage */}
        <div className="relative mx-auto mt-8 h-[340px] sm:h-[395px] max-w-5xl flex items-center justify-center">
          {ARC_SHOWCASE_CARDS.map((card, idx) => {
            // Circular offset relative to activeIndex (-3..+3)
            let offset = idx - activeIndex;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const abs = Math.abs(offset);
            const isVisible = abs <= 3;
            const isCenter = offset === 0;

            const translateX = offset * 135;
            const translateY = abs * abs * 14; // parabolic arc drop
            const rotateZ = offset * 7.5; // fanned tilt
            const scale = isCenter ? 1.05 : Math.max(0.72, 1 - abs * 0.11);
            const zIndex = 20 - abs;
            const opacity = isVisible ? Math.max(0.35, 1 - abs * 0.22) : 0;

            return (
              <motion.div
                key={card.id}
                onClick={() => setActiveIndex(idx)}
                animate={{
                  x: translateX,
                  y: translateY,
                  rotate: rotateZ,
                  scale,
                  opacity,
                  zIndex,
                }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                style={{ pointerEvents: isVisible ? "auto" : "none" }}
                className={`absolute w-[210px] sm:w-[260px] aspect-[3/4] overflow-hidden rounded-[1.75rem] bg-white p-2 shadow-[0_24px_60px_rgba(0,0,0,0.16)] cursor-pointer ${
                  isCenter
                    ? "ring-2 ring-[#C8102E]"
                    : "ring-1 ring-black/10 hover:ring-[#8B1A2B]/40"
                }`}
              >
                <div className="relative h-full w-full overflow-hidden rounded-[1.35rem] bg-[#141416]">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3.5 text-left text-white">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#F5B800]">
                      {card.price}
                    </span>
                    <p className="font-editorial text-lg font-bold leading-tight">
                      {card.title}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Active Card Info & Controls */}
        <div className="mt-6 flex flex-col items-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#71717A]">
            {activeCard.subtitle}
          </p>
          <h3 className="font-editorial mt-1 text-3xl font-bold text-[#141416]">
            {activeCard.title}
          </h3>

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
      </div>
    </section>
  );
}
