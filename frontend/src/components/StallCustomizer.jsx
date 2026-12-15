import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, MessageCircle } from "lucide-react";
import { BRAND_INFO, CUSTOMIZER_FINISHES } from "../data/stallsData";

const SIZES = [
  { id: "8ft", label: "8 ft Compact", add: 0 },
  { id: "12ft", label: "12 ft Standard", add: 28000 },
  { id: "16ft", label: "16 ft Grand", add: 56000 },
];

const CRAFT_LAYERS = [
  { step: "01", title: "304 SS Frame", desc: "TIG-welded heavy modular chassis" },
  { step: "02", title: "HSG Laser Jali", desc: "CNC fiber-cut signature fascia" },
  { step: "03", title: "LED & Branding", desc: "Backlit catering name board" },
];

export default function StallCustomizer() {
  const [selectedFinish, setSelectedFinish] = useState(CUSTOMIZER_FINISHES[0]);
  const [selectedSize, setSelectedSize] = useState(SIZES[1]);
  const [includeNameBoard, setIncludeNameBoard] = useState(true);

  const totalEstimate =
    selectedFinish.basePrice +
    selectedSize.add +
    (includeNameBoard ? 18500 : 0);

  const formattedPrice = new Intl.NumberFormat("en-IN").format(totalEstimate);

  return (
    <section
      id="customizer"
      className="relative py-12 sm:py-16 bg-white overflow-hidden"
    >
      {/* Sweeping Animated Bezier Laser/Craft Lines (Direct Reel Motif) */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        viewBox="0 0 1440 700"
        fill="none"
        preserveAspectRatio="none"
      >
        <motion.path
          d="M -60 180 C 320 40, 620 420, 1500 160"
          stroke="#C8102E"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, ease: "easeInOut" }}
        />
        <motion.path
          d="M -60 480 C 420 620, 960 140, 1500 500"
          stroke="#D4AF37"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 2.1, delay: 0.2, ease: "easeInOut" }}
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8102E]">
            Interactive Stall Studio
          </p>
          <h2 className="font-editorial mt-2 text-4xl sm:text-5xl lg:text-6xl font-bold text-[#141416]">
            Three crafts, <span className="italic text-[#8B1A2B]">one stall.</span>
          </h2>
          <p className="mt-3 text-sm text-[#52525B]">
            Choose a finish to craft with — customize your stall length and backlit
            catering name board for an instant factory-direct estimate.
          </p>
        </div>

        {/* 3-Column Interactive Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: 3 Craft Layer Indicators */}
          <div className="lg:col-span-3 space-y-4">
            {CRAFT_LAYERS.map((layer) => (
              <div
                key={layer.step}
                className="flex items-start gap-3.5 rounded-2xl bg-[#F4F5F7] p-4 ring-1 ring-black/5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8B1A2B] text-xs font-extrabold text-white">
                  {layer.step}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#141416]">{layer.title}</h3>
                  <p className="text-xs text-[#52525B] mt-0.5">{layer.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Center: Glossy Swatches + Live Preview */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="relative w-full max-w-md aspect-[4/3] overflow-hidden rounded-3xl bg-[#141416] p-2 shadow-2xl ring-1 ring-black/10">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedFinish.id}
                  src={selectedFinish.image}
                  alt={selectedFinish.name}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="h-full w-full rounded-2xl object-cover"
                />
              </AnimatePresence>
              <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-black/75 px-4 py-3 text-white backdrop-blur-md">
                <p className="text-xs font-bold text-[#F5B800]">
                  {selectedFinish.name} • {selectedSize.label}
                </p>
                <p className="text-[11px] text-white/80 mt-0.5">
                  {selectedFinish.desc}
                </p>
              </div>
            </div>

            {/* Glossy Circular Material Swatches */}
            <p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#71717A]">
              Choose a finish to craft with
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3.5">
              {CUSTOMIZER_FINISHES.map((finish) => {
                const active = selectedFinish.id === finish.id;
                return (
                  <button
                    key={finish.id}
                    onClick={() => setSelectedFinish(finish)}
                    title={finish.name}
                    className={`relative h-12 w-12 rounded-full transition-transform cursor-pointer ${
                      active
                        ? "scale-115 ring-3 ring-[#C8102E] ring-offset-2"
                        : "hover:scale-105 ring-1 ring-black/15"
                    }`}
                    style={{ background: finish.swatch }}
                  >
                    {active && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <Check className="h-5 w-5 text-white drop-shadow" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Size, Add-ons & Live Price Counter */}
          <div className="lg:col-span-3 rounded-3xl bg-[#F4F5F7] p-6 ring-1 ring-black/5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
              Stall Length
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {SIZES.map((sz) => {
                const active = selectedSize.id === sz.id;
                return (
                  <button
                    key={sz.id}
                    onClick={() => setSelectedSize(sz)}
                    className={`rounded-xl py-2 text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-[#141416] text-white"
                        : "bg-white text-[#141416] ring-1 ring-black/10 hover:ring-[#8B1A2B]"
                    }`}
                  >
                    {sz.id}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl bg-white p-3.5 ring-1 ring-black/5">
              <div>
                <p className="text-xs font-bold text-[#141416]">
                  LED Name Board
                </p>
                <p className="text-[11px] text-[#71717A]">+ ₹18,500</p>
              </div>
              <button
                onClick={() => setIncludeNameBoard((v) => !v)}
                className={`h-7 w-12 rounded-full p-1 transition cursor-pointer ${
                  includeNameBoard ? "bg-[#C8102E]" : "bg-zinc-300"
                }`}
                aria-label="Toggle LED Name Board"
              >
                <span
                  className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    includeNameBoard ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Live Price Counter */}
            <div className="mt-6 border-t border-black/10 pt-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
                Estimated Factory Build
              </span>
              <motion.p
                key={totalEstimate}
                initial={{ opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-editorial text-4xl font-bold text-[#8B1A2B] mt-1"
              >
                ₹{formattedPrice}
              </motion.p>
            </div>

            <a
              href={`${BRAND_INFO.whatsappUrl}?text=${encodeURIComponent(
                `Hello Vijay Buffet Stall! Custom Quote Request:\n• Finish: ${selectedFinish.name}\n• Length: ${selectedSize.label}\n• LED Name Board: ${
                  includeNameBoard ? "Yes" : "No"
                }\n• Estimated Budget: ₹${formattedPrice}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#C8102E] px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#C8102E]/25 transition hover:bg-[#8B1A2B]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send Spec on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
