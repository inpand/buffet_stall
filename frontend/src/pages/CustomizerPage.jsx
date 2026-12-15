import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, MessageCircle } from "lucide-react";
import { BRAND_INFO, CUSTOMIZER_FINISHES } from "../data/stallsData";

const LENGTH_OPTIONS = [
  { id: "6ft", label: "6 ft Module", chafers: "2–3 Chafing Dishes", add: -15000 },
  { id: "8ft", label: "8 ft Compact", chafers: "3–4 Chafing Dishes", add: 0 },
  { id: "12ft", label: "12 ft Banquet", chafers: "5–6 Chafing Dishes", add: 28000 },
  { id: "16ft", label: "16 ft Grand", chafers: "6–8 Chafing Dishes", add: 56000 },
];

const STEEL_GRADES = [
  { id: "ss304", label: "Certified SS 304 (16G Top)", add: 0 },
  { id: "ss202", label: "Event SS 202 (18G Top)", add: -12000 },
];

const LED_MODES = [
  { id: "warm", label: "3000K Warm Gold", add: 0 },
  { id: "rgbw", label: "DMX RGBW Multi-Color", add: 9500 },
];

export default function CustomizerPage() {
  const [selectedFinish, setSelectedFinish] = useState(CUSTOMIZER_FINISHES[0]);
  const [selectedLength, setSelectedLength] = useState(LENGTH_OPTIONS[2]);
  const [selectedGrade, setSelectedGrade] = useState(STEEL_GRADES[0]);
  const [selectedLed, setSelectedLed] = useState(LED_MODES[0]);
  const [includeNameBoard, setIncludeNameBoard] = useState(true);
  const [cateringName, setCateringName] = useState("");

  const totalEstimate = Math.max(
    65000,
    selectedFinish.basePrice +
      selectedLength.add +
      selectedGrade.add +
      selectedLed.add +
      (includeNameBoard ? 18500 : 0)
  );
  const formattedPrice = new Intl.NumberFormat("en-IN").format(totalEstimate);

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="relative min-h-screen bg-[#F4F5F7] pt-24 pb-12 overflow-hidden"
    >
      {/* Sweeping Animated Bezier Laser/Craft Lines */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
        viewBox="0 0 1440 700"
        fill="none"
        preserveAspectRatio="none"
      >
        <motion.path
          d="M -60 160 C 320 40, 620 420, 1500 140"
          stroke="#C8102E"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6, ease: "easeInOut" }}
        />
        <motion.path
          d="M -60 480 C 420 620, 960 140, 1500 500"
          stroke="#D4AF37"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.9, delay: 0.2, ease: "easeInOut" }}
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8102E]">
            3-Craft Customizer Studio
          </p>
          <h1 className="font-editorial mt-2 text-4xl sm:text-5xl lg:text-6xl font-bold text-[#141416]">
            Configure Your{" "}
            <span className="italic text-[#8B1A2B]">Signature Stall.</span>
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Select finish, steel grade, modular span, LED lighting, and your
            custom catering name board to generate an instant factory spec sheet.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Preview + Swatches */}
          <motion.div
            initial={{ opacity: 0, y: -26, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ type: "spring", stiffness: 180, damping: 20 }}
            className="lg:col-span-7 rounded-3xl bg-white p-5 sm:p-7 shadow-sm ring-1 ring-black/5"
          >
            <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-[#141416]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedFinish.id}
                  src={selectedFinish.image}
                  alt={selectedFinish.name}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>

              <div className="absolute top-4 left-4 rounded-full bg-[#8B1A2B]/90 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                {selectedLength.label} • {selectedLength.chafers}
              </div>

              {cateringName.trim() && (
                <div className="absolute top-4 right-4 rounded-xl bg-black/80 px-4 py-2 text-xs font-extrabold tracking-widest text-[#F5B800] ring-1 ring-[#F5B800]/50 backdrop-blur-md uppercase">
                  {cateringName}
                </div>
              )}

              <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-black/75 p-4 text-white backdrop-blur-md">
                <p className="text-xs font-bold text-[#F5B800]">
                  {selectedFinish.name} • {selectedGrade.label}
                </p>
                <p className="text-xs text-white/80 mt-0.5">{selectedFinish.desc}</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                1. Choose Finish & Jali Theme
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3.5">
                {CUSTOMIZER_FINISHES.map((finish) => {
                  const active = selectedFinish.id === finish.id;
                  return (
                    <button
                      key={finish.id}
                      onClick={() => setSelectedFinish(finish)}
                      className={`flex items-center gap-2.5 rounded-full pr-4 pl-1.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? "bg-[#141416] text-white shadow-md"
                          : "bg-[#F4F5F7] text-[#141416] hover:bg-[#e5e7eb]"
                      }`}
                    >
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full ring-1 ring-black/15"
                        style={{ background: finish.swatch }}
                      >
                        {active && <Check className="h-3.5 w-3.5 text-white" />}
                      </span>
                      <span>{finish.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right Configuration Controls */}
          <motion.div
            initial={{ opacity: 0, y: -26, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.1 }}
            className="lg:col-span-5 rounded-3xl bg-white p-6 sm:p-7 shadow-sm ring-1 ring-black/5 space-y-5"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                2. Modular Length
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {LENGTH_OPTIONS.map((len) => (
                  <button
                    key={len.id}
                    onClick={() => setSelectedLength(len)}
                    className={`rounded-2xl p-3 text-left transition cursor-pointer ${
                      selectedLength.id === len.id
                        ? "bg-[#8B1A2B] text-white shadow-md"
                        : "bg-[#F4F5F7] text-[#141416] hover:bg-[#e7e8ec]"
                    }`}
                  >
                    <p className="text-xs font-bold">{len.label}</p>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        selectedLength.id === len.id ? "text-white/80" : "text-[#71717A]"
                      }`}
                    >
                      {len.chafers}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                3. Stainless Steel Grade
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {STEEL_GRADES.map((gr) => (
                  <button
                    key={gr.id}
                    onClick={() => setSelectedGrade(gr)}
                    className={`rounded-xl px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                      selectedGrade.id === gr.id
                        ? "bg-[#141416] text-white"
                        : "bg-[#F4F5F7] text-[#141416]"
                    }`}
                  >
                    {gr.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                4. LED Illumination System
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {LED_MODES.map((led) => (
                  <button
                    key={led.id}
                    onClick={() => setSelectedLed(led)}
                    className={`rounded-xl px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                      selectedLed.id === led.id
                        ? "bg-[#141416] text-white"
                        : "bg-[#F4F5F7] text-[#141416]"
                    }`}
                  >
                    {led.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#F4F5F7] p-3.5">
              <div>
                <p className="text-xs font-bold text-[#141416]">
                  Backlit Catering Name Board
                </p>
                <p className="text-[11px] text-[#71717A]">Custom laser logo (+ ₹18,500)</p>
              </div>
              <button
                onClick={() => setIncludeNameBoard((v) => !v)}
                className={`h-7 w-12 rounded-full p-1 transition cursor-pointer ${
                  includeNameBoard ? "bg-[#C8102E]" : "bg-zinc-300"
                }`}
              >
                <span
                  className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    includeNameBoard ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {includeNameBoard && (
              <input
                type="text"
                value={cateringName}
                onChange={(e) => setCateringName(e.target.value)}
                placeholder="Type your Catering Name for preview..."
                className="w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-semibold text-[#141416] ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]"
              />
            )}

            <div className="border-t border-black/10 pt-4 flex items-end justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
                  Factory Estimate
                </span>
                <motion.p
                  key={totalEstimate}
                  initial={{ opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-editorial text-4xl font-bold text-[#8B1A2B]"
                >
                  ₹{formattedPrice}
                </motion.p>
              </div>
              <span className="text-[11px] text-[#71717A]">Ex-Coimbatore</span>
            </div>

            <a
              href={`${BRAND_INFO.whatsappUrl}?text=${encodeURIComponent(
                `Hello Vijay Buffet Stall! Custom Studio Spec:\n• Finish: ${selectedFinish.name}\n• Length: ${selectedLength.label} (${selectedLength.chafers})\n• Steel: ${selectedGrade.label}\n• LED: ${selectedLed.label}\n• Name Board: ${
                  includeNameBoard ? `Yes (${cateringName || "Custom"})` : "No"
                }\n• Estimated Total: ₹${formattedPrice}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8102E] px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#C8102E]/25 transition hover:bg-[#8B1A2B]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send Spec Sheet on WhatsApp</span>
            </a>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
