import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ShieldCheck, Cpu, Flame, Layers } from "lucide-react";
import { CRAFT_PROCESS, ENGINEERING_SPECS, FAQS } from "../data/stallsData";
import { useSiteData } from "../hooks/useSiteData";

const ICONS = [Cpu, Layers, Flame, ShieldCheck];

export default function CraftPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const siteData = useSiteData();
  const faqs = siteData?.faqs?.length ? siteData.faqs : FAQS;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="min-h-screen bg-[#F4F5F7] pt-28 sm:pt-32 pb-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 space-y-14">
        {/* Hero Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 20 }}
            className="lg:col-span-7 space-y-4"
          >
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8102E]">
              In-House Coimbatore Engineering
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold text-[#141416] leading-tight">
              Built on <span className="italic text-[#8B1A2B]">HSG Fiber Laser</span>{" "}
              &amp; Certified 304 Steel.
            </h1>
            <p className="text-sm sm:text-base text-[#52525B] leading-relaxed text-justify max-w-2xl">
              Unlike resellers who outsource fabrication, Vijay Buffet Stall
              Manufacturing runs its own CAD design studio, HSG CNC fiber-laser
              cutting machine, argon TIG welding bays, and LED testing bench in
              Neelikonampalayam, Coimbatore.
            </p>
          </motion.div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <motion.img
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 170, damping: 20, delay: 0.1 }}
              src="/images/stalls/workshop_canopy.png"
              alt="Coimbatore Workshop SS Stall"
              className="aspect-square w-full rounded-3xl object-cover shadow-md"
            />
            <motion.img
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 170, damping: 20, delay: 0.18 }}
              src="/images/stalls/workshop_black_jali.jpg"
              alt="CNC Laser Cut Jali Panel"
              className="aspect-square w-full rounded-3xl object-cover shadow-md mt-6"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-8 space-y-12">
        {/* 4-Step Fabrication Pipeline */}
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8102E] mb-2">
            From Sheet to Banquet
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#141416] mb-6">
            Our 4-Stage Manufacturing Process
          </h2>

          <div className="relative">
            {/* Animated Desktop Pipeline Connector Beam */}
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:block pointer-events-none absolute top-11 left-[12%] right-[12%] h-[2px] origin-left bg-gradient-to-r from-[#8B1A2B]/30 via-[#F5B800] to-[#8B1A2B]/30"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CRAFT_PROCESS.map((item, idx) => {
                const Icon = ICONS[idx % ICONS.length];
                return (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 28, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      type: "spring",
                      stiffness: 180,
                      damping: 20,
                      delay: idx * 0.1,
                    }}
                    whileHover={{ y: -10, scale: 1.02 }}
                    whileTap={{ scale: 0.99 }}
                    className="group relative overflow-hidden rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 transition-all duration-300 ease-out hover:bg-gradient-to-br hover:from-[#8B1A2B] hover:via-[#731323] hover:to-[#4A0A18] hover:ring-2 hover:ring-[#F5B800]/75 hover:shadow-[0_24px_50px_-12px_rgba(139,26,43,0.45)] cursor-pointer"
                  >
                    {/* Sweeping Metallic Sheen on Hover */}
                    <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />

                    {/* Giant Subtle Watermark Step Number */}
                    <span className="pointer-events-none select-none font-editorial absolute -bottom-4 right-3 text-7xl font-black text-[#141416]/[0.04] transition-colors duration-300 group-hover:text-white/[0.08]">
                      {item.step}
                    </span>

                    <div className="relative z-10 flex items-center justify-between mb-5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#8B1A2B] text-xs font-extrabold text-white shadow-sm ring-2 ring-[#8B1A2B]/15 transition-all duration-300 group-hover:scale-110 group-hover:bg-[#F5B800] group-hover:text-[#141416] group-hover:ring-[#F5B800]/40">
                        {item.step}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F4F5F7] text-[#D4AF37] transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-white/15 group-hover:text-[#F5B800]">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <h3 className="relative z-10 font-editorial text-2xl font-bold text-[#141416] transition-colors duration-300 group-hover:text-white">
                      {item.title}
                    </h3>
                    <p className="relative z-10 mt-2 text-xs text-[#52525B] leading-relaxed text-justify transition-colors duration-300 group-hover:text-white/85">
                      {item.desc}
                    </p>

                    {/* Bottom Gold Accent Bar Reveal */}
                    <div className="absolute bottom-0 inset-x-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#F5B800] via-[#fde047] to-[#F5B800] transition-transform duration-300 ease-out group-hover:scale-x-100" />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Technical Specification Matrix */}
        <div className="rounded-3xl bg-white p-6 sm:p-10 shadow-sm ring-1 ring-black/5">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8102E]">
            Commercial Catering Standards
          </p>
          <h2 className="font-editorial mt-1 text-3xl sm:text-4xl font-bold text-[#141416] mb-6">
            Engineering &amp; Material Specifications
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ENGINEERING_SPECS.map((s, idx) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: -22, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  type: "spring",
                  stiffness: 190,
                  damping: 22,
                  delay: idx * 0.05,
                }}
                className="rounded-2xl bg-[#F4F5F7] p-5 ring-1 ring-black/5"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B1A2B]">
                  {s.title}
                </span>
                <p className="mt-1 text-base font-extrabold text-[#141416]">
                  {s.spec}
                </p>
                <p className="mt-2 text-xs text-[#52525B] leading-relaxed text-justify">
                  {s.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Interactive FAQ Accordion */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8102E]">
              Buyer Guide
            </p>
            <h2 className="font-editorial mt-1 text-3xl sm:text-4xl font-bold text-[#141416]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: -16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5 shadow-sm"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  >
                    <span className="text-sm font-bold text-[#141416]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#8B1A2B] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="px-5 pb-4 text-xs text-[#52525B] leading-relaxed text-justify"
                      >
                        {faq.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
