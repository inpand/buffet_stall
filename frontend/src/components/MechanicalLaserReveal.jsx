import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const TOLERANCES = [
  { label: "Laser Kerf Tolerance", value: "±0.05 mm" },
  { label: "Tabletop Gauge", value: "16G–18G SS 304" },
  { label: "Static Load Rating", value: "200 kg / Module" },
  { label: "LED Ingress Rating", value: "IP65 Waterproof" },
];

export default function MechanicalLaserReveal() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Scroll-driven CNC laser gantry travel (Reel 3 Motif)
  const laserX = useTransform(scrollYProgress, [0.15, 0.75], ["6%", "88%"]);
  const textClip = useTransform(
    scrollYProgress,
    [0.15, 0.68],
    ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"]
  );

  return (
    <section
      ref={sectionRef}
      className="relative bg-white py-14 sm:py-18 overflow-hidden border-y border-black/5"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
              HSG CNC Fiber Laser Precision
            </p>
            {/* Scroll-Etched Editorial Statement */}
            <div className="relative mt-2">
              <h2 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-zinc-200 select-none">
                THE STANDARD.
              </h2>
              <motion.h2
                style={{ clipPath: textClip }}
                className="font-editorial absolute inset-0 text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#141416]"
              >
                THE <span className="italic text-[#8B1A2B]">STANDARD.</span>
              </motion.h2>
            </div>
          </div>

          <p className="max-w-md text-xs sm:text-sm text-[#52525B] leading-relaxed text-justify">
            Every arch, lotus jali, and catering logo is cut on our in-house
            HSG fiber laser before argon TIG welding — zero outsourced panels,
            consistent fitment across 20-foot banquet lines.
          </p>
        </div>

        {/* Scroll-Driven Mechanical Gantry Rail */}
        <div className="relative my-6 rounded-2xl bg-[#F4F5F7] px-4 py-7 ring-1 ring-black/5">
          {/* Brushed Steel Gantry Beam */}
          <div className="relative h-2 w-full rounded-full bg-gradient-to-r from-zinc-300 via-zinc-500 to-zinc-300">
            {/* Moving CNC Laser Head */}
            <motion.div
              style={{ left: laserX }}
              className="absolute -top-4 -translate-x-1/2 flex flex-col items-center"
            >
              <div className="h-9 w-11 rounded-lg bg-[#141416] shadow-lg ring-2 ring-[#F5B800] flex items-center justify-center">
                <span className="h-2 w-2 rounded-full bg-[#C8102E] animate-ping" />
              </div>
              {/* Laser Beam */}
              <div className="h-6 w-[2px] bg-gradient-to-b from-[#F5B800] via-[#C8102E] to-transparent" />
            </motion.div>
          </div>

          {/* Tolerance Specs Row */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {TOLERANCES.map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-white p-3.5 ring-1 ring-black/5"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                  {item.label}
                </p>
                <p className="font-editorial mt-0.5 text-2xl font-bold text-[#8B1A2B]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
