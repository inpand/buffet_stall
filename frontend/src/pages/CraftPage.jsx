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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CRAFT_PROCESS.map((item, idx) => {
              const Icon = ICONS[idx % ICONS.length];
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: -26, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    type: "spring",
                    stiffness: 180,
                    damping: 20,
                    delay: idx * 0.08,
                  }}
                  whileHover={{ y: -6 }}
                  className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8B1A2B] text-xs font-extrabold text-white">
                      {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-[#D4AF37]" />
                  </div>
                  <h3 className="font-editorial text-2xl font-bold text-[#141416]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#52525B] leading-relaxed text-justify">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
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
