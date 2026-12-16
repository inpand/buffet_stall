import { useState } from "react";
import { motion } from "framer-motion";
import { Check, MessageCircle, Sun, Copy } from "lucide-react";
import { BRAND_INFO, CUSTOMIZER_FINISHES } from "../data/stallsData";
import { useSiteData } from "../hooks/useSiteData";
import Customizer3DStage from "../components/Customizer3DStage";

const LENGTH_OPTIONS = [
  { id: "6ft", label: "6 ft Module", chafers: "2 Chafing Dishes", power: "180W", add: -15000 },
  { id: "8ft", label: "8 ft Compact", chafers: "3 Chafing Dishes", power: "240W", add: 0 },
  { id: "12ft", label: "12 ft Banquet", chafers: "5 Chafing Dishes", power: "360W", add: 28000 },
  { id: "16ft", label: "16 ft Grand", chafers: "7 Chafing Dishes", power: "480W", add: 56000 },
];

const STEEL_GRADES = [
  { id: "ss304", label: "Certified SS 304 (16G Top)", add: 0 },
  { id: "ss202", label: "Event SS 202 (18G Top)", add: -12000 },
];

const LED_MODES = [
  { id: "warm", label: "Warm Gold", swatch: "#FFB830", add: 0 },
  { id: "white", label: "Ice White", swatch: "#E0F2FE", add: 0 },
  { id: "crimson", label: "Crimson", swatch: "#F43F5E", add: 3500 },
  { id: "emerald", label: "Emerald", swatch: "#10B981", add: 3500 },
  { id: "rgbw", label: "DMX RGBW", swatch: "conic-gradient(#F43F5E, #F5B800, #10B981, #38BDF8, #F43F5E)", add: 9500 },
];

export default function CustomizerPage() {
  const siteData = useSiteData();
  const finishes = siteData?.customizer_finishes?.length
    ? CUSTOMIZER_FINISHES.map((localFin) => {
        const liveFin = siteData.customizer_finishes.find((f) => f.id === localFin.id);
        return liveFin ? { ...localFin, ...liveFin, basePrice: Number(liveFin.basePrice) } : localFin;
      })
    : CUSTOMIZER_FINISHES;
  const [selectedFinish, setSelectedFinish] = useState(CUSTOMIZER_FINISHES[0]);
  const activeFinish = finishes.find((f) => f.id === selectedFinish.id) || selectedFinish;
  const [selectedLength, setSelectedLength] = useState(LENGTH_OPTIONS[2]);
  const [selectedGrade, setSelectedGrade] = useState(STEEL_GRADES[0]);
  const [selectedLed, setSelectedLed] = useState(LED_MODES[0]);
  const [ledBrightness, setLedBrightness] = useState(85);
  const [includeNameBoard, setIncludeNameBoard] = useState(true);
  const [includeInduction, setIncludeInduction] = useState(false);
  const [cateringName, setCateringName] = useState("");
  const [copied, setCopied] = useState(false);

  const totalEstimate = Math.max(
    65000,
    activeFinish.basePrice +
      selectedLength.add +
      selectedGrade.add +
      selectedLed.add +
      (includeNameBoard ? 18500 : 0) +
      (includeInduction ? 8500 : 0)
  );
  const formattedPrice = new Intl.NumberFormat("en-IN").format(totalEstimate);
  const specText = `Vijay Buffet Stall Manufacturing — Custom 3D Spec\n• Finish: ${selectedFinish.name}\n• Length: ${selectedLength.label} (${selectedLength.chafers})\n• Steel: ${selectedGrade.label}\n• LED: ${selectedLed.label} (${ledBrightness}%)\n• Induction Cutouts: ${includeInduction ? "Yes" : "No"}\n• Name Board: ${includeNameBoard ? `Yes (${cateringName || "Custom"})` : "No"}\n• Estimated Total: ₹${formattedPrice} (Ex-Coimbatore)`;

  const handleCopySpec = async () => {
    try {
      await navigator.clipboard.writeText(specText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleLogQuote = () => {
    fetch("/api/customizer-quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        catering_name: cateringName,
        finish_name: selectedFinish.name,
        length_label: selectedLength.label,
        steel_grade: selectedGrade.label,
        led_mode: selectedLed.label,
        led_brightness: ledBrightness,
        include_name_board: includeNameBoard,
        include_induction: includeInduction,
        estimated_total: totalEstimate,
      }),
    }).catch(() => {
      // Non-blocking if PHP backend is offline
    });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="relative min-h-screen bg-[#F4F5F7] pt-28 sm:pt-32 pb-16 overflow-hidden"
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
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
            Real-Time 3D Stall Studio
          </p>
          <h1 className="font-editorial mt-2 text-3xl sm:text-5xl font-bold tracking-tight text-[#141416]">
            Build Your{" "}
            <span className="italic text-[#8B1A2B]">Custom Counter.</span>
          </h1>
          <p className="mt-2 text-sm text-[#3F3F46]">
            Inspect exploded engineering layers, switch camera angles, test DMX
            LEDs, and preview your catering name board live in 3D.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Live 3D Configurator Stage + Swatches + Telemetry */}
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ type: "spring", stiffness: 180, damping: 20 }}
            className="lg:col-span-7 rounded-3xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-black/5 space-y-5"
          >
            <Customizer3DStage
              finishId={selectedFinish.id}
              finishName={selectedFinish.name}
              lengthId={selectedLength.id}
              gradeId={selectedGrade.id}
              ledId={selectedLed.id}
              ledBrightness={ledBrightness}
              includeNameBoard={includeNameBoard}
              includeInduction={includeInduction}
              cateringName={cateringName}
            />

            {/* Finish Swatches */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                Finish &amp; Jali Architecture
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                {finishes.map((finish) => {
                  const active = selectedFinish.id === finish.id;
                  return (
                    <button
                      key={finish.id}
                      onClick={() => setSelectedFinish(finish)}
                      className={`flex items-center gap-2 rounded-full pr-3.5 pl-1.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? "bg-[#141416] text-white shadow-md"
                          : "bg-[#F4F5F7] text-[#141416] hover:bg-[#e5e7eb]"
                      }`}
                    >
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full ring-1 ring-black/15"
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

            {/* Live Engineering BOM Strip */}
            <div className="grid grid-cols-3 gap-3 rounded-2xl bg-[#F4F5F7] p-3.5 text-center ring-1 ring-black/5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                  LED Power
                </p>
                <p className="text-sm font-extrabold text-[#141416] mt-0.5">
                  {selectedLength.power} (12V)
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                  Load Rating
                </p>
                <p className="text-sm font-extrabold text-[#141416] mt-0.5">
                  200 kg / Module
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                  Dispatch Time
                </p>
                <p className="text-sm font-extrabold text-[#8B1A2B] mt-0.5">
                  10–14 Days
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Configuration Controls */}
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.08 }}
            className="lg:col-span-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 space-y-4"
          >
            {/* Modular Length */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                Modular Length
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {LENGTH_OPTIONS.map((len) => (
                  <button
                    key={len.id}
                    onClick={() => setSelectedLength(len)}
                    className={`rounded-2xl p-2.5 text-left transition cursor-pointer ${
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

            {/* Steel Grade */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                Stainless Steel Grade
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

            {/* LED Spectrum + Dimmer */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                  LED Illumination
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8B1A2B]">
                  <Sun className="h-3 w-3" />
                  {ledBrightness}%
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {LED_MODES.map((led) => {
                  const active = selectedLed.id === led.id;
                  return (
                    <button
                      key={led.id}
                      onClick={() => setSelectedLed(led)}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                        active
                          ? "bg-[#141416] text-white shadow"
                          : "bg-[#F4F5F7] text-[#141416] hover:bg-[#e5e7eb]"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15"
                        style={{ background: led.swatch }}
                      />
                      <span>{led.label}</span>
                    </button>
                  );
                })}
              </div>

              <input
                type="range"
                min={30}
                max={100}
                value={ledBrightness}
                onChange={(e) => setLedBrightness(Number(e.target.value))}
                className="w-full accent-[#C8102E] cursor-pointer"
                aria-label="LED brightness"
              />
            </div>

            {/* Toggles: Induction Cutouts + Name Board */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex items-center justify-between rounded-2xl bg-[#F4F5F7] p-3">
                <div>
                  <p className="text-xs font-bold text-[#141416]">Induction Cutouts</p>
                  <p className="text-[10px] text-[#71717A]">+ ₹8,500</p>
                </div>
                <button
                  onClick={() => setIncludeInduction((v) => !v)}
                  className={`h-6 w-11 rounded-full p-0.5 transition cursor-pointer ${
                    includeInduction ? "bg-[#C8102E]" : "bg-zinc-300"
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      includeInduction ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-[#F4F5F7] p-3">
                <div>
                  <p className="text-xs font-bold text-[#141416]">LED Name Board</p>
                  <p className="text-[10px] text-[#71717A]">+ ₹18,500</p>
                </div>
                <button
                  onClick={() => setIncludeNameBoard((v) => !v)}
                  className={`h-6 w-11 rounded-full p-0.5 transition cursor-pointer ${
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
            </div>

            {includeNameBoard && (
              <input
                type="text"
                value={cateringName}
                onChange={(e) => setCateringName(e.target.value)}
                placeholder="Type your Catering Name for live 3D preview..."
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

            <div className="flex items-center gap-2.5">
              <a
                href={`${BRAND_INFO.whatsappUrl}?text=${encodeURIComponent(specText)}`}
                target="_blank"
                rel="noreferrer"
                onClick={handleLogQuote}
                className="flex-1 flex items-center justify-center gap-2 rounded-full bg-[#C8102E] px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#C8102E]/25 transition hover:bg-[#8B1A2B]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleCopySpec}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F5F7] px-4 py-3.5 text-xs font-bold text-[#141416] ring-1 ring-black/10 transition hover:bg-[#e5e7eb] cursor-pointer"
                title="Copy Spec Sheet"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
