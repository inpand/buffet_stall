import { useRef, useState } from "react";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { BRAND_INFO } from "../data/stallsData";

const CRAFT_STAGES = [
  {
    step: "01",
    title: "2D / 3D CAD & Brand Layout",
    spec: "Custom Chafing Span • Hall Blueprint",
    desc: "Every order begins with a scaled CAD layout mapping your exact chafing dish count, induction cutouts, and catering name board proportions.",
    image: "/images/stalls/workshop_canopy.png",
  },
  {
    step: "02",
    title: "HSG CNC Fiber Laser Cutting",
    spec: "20–22G Steel • ±0.05 mm Precision",
    desc: "Our in-house HSG CNC fiber laser carves burr-free Mughal arches, geometric rings, and intricate floral jali patterns directly from sheet metal.",
    image: "/images/stalls/workshop_black_jali.jpg",
  },
  {
    step: "03",
    title: "Argon TIG Welding & 304 SS Deck",
    spec: "16–18G Certified SS 304 • 200 kg Load",
    desc: "Food-grade 304 stainless steel tops are argon TIG-welded, passivated, and buffed seamless so zero moisture or food residue can trap.",
    image: "/images/stalls/workshop_wave_gold.jpg",
  },
  {
    step: "04",
    title: "IP65 LED & 24-Hr Burn-In Test",
    spec: "12V/24V SMPS • Translucent Acrylic",
    desc: "Waterproof SMD LED strips, acrylic diffusers, and lockable 5-inch castors undergo a 24-hour continuous illumination test before dispatch.",
    image: "/images/stalls/premium_hall.jpg",
  },
];

export default function ScrollCraftStory() {
  const containerRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = Math.min(CRAFT_STAGES.length - 1, Math.max(0, Math.floor(v * CRAFT_STAGES.length)));
    if (idx !== activeIdx) setActiveIdx(idx);
  });

  const current = CRAFT_STAGES[activeIdx];

  return (
    <section
      ref={containerRef}
      className="relative bg-[#8B1A2B] text-white py-14 sm:py-16 overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 75% 30%, #B21F35 0%, #8B1A2B 55%, #5A0D1B 100%)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Circular Step Progress (Reel 1 Motif) */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#F5B800]">
                Inside The Coimbatore Factory
              </p>
              <h2 className="font-editorial mt-1.5 text-3xl sm:text-5xl font-bold leading-tight">
                Four Stages to{" "}
                <span className="italic text-[#F5B800]">Perfection.</span>
              </h2>
            </div>

            <div className="space-y-2.5">
              {CRAFT_STAGES.map((stage, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={stage.step}
                    onClick={() => setActiveIdx(idx)}
                    className={`w-full flex items-start gap-3.5 rounded-2xl p-3.5 text-left transition cursor-pointer ${
                      isActive
                        ? "bg-white/15 ring-1 ring-[#F5B800]/60 shadow-lg"
                        : "bg-white/5 hover:bg-white/10 opacity-75"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition ${
                        isActive
                          ? "bg-[#F5B800] text-[#141416] scale-105"
                          : "bg-white/15 text-white"
                      }`}
                    >
                      {stage.step}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-white">
                          {stage.title}
                        </h3>
                      </div>
                      <p className="text-[11px] font-semibold text-[#F5B800] mt-0.5">
                        {stage.spec}
                      </p>
                      {isActive && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="mt-1.5 text-xs text-white/85 leading-relaxed text-justify"
                        >
                          {stage.desc}
                        </motion.p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Pinned / Animated Stage Visual */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-3xl bg-[#141416] p-2 shadow-2xl ring-1 ring-white/20">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.step}
                  initial={{ opacity: 0, scale: 1.06, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative h-full w-full overflow-hidden rounded-2xl"
                >
                  <img
                    src={current.image}
                    alt={current.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-5 flex items-end justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#F5B800]">
                        Stage {current.step} • {current.spec}
                      </span>
                      <p className="font-editorial text-2xl font-bold text-white">
                        {current.title}
                      </p>
                    </div>
                    <a
                      href={BRAND_INFO.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hidden sm:inline-flex shrink-0 rounded-full bg-[#F5B800] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#141416] hover:brightness-110"
                    >
                      Book Factory Visit
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
