import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, Factory, ShieldCheck, Truck } from "lucide-react";

const PILLARS = [
  {
    title: "In-House HSG CNC Fiber Laser Cutting",
    sub: "Micron-sharp jali arches & brand typography",
  },
  {
    title: "Certified 16–18G SS 304 Food-Grade Steel",
    sub: "Argon TIG-welded & mirror-buffed joints",
  },
  {
    title: "Custom Backlit Catering Name Boards",
    sub: "IP65 waterproof 12V LEDs, 24-hr tested",
  },
  {
    title: "Direct Factory Pricing • Pan-South India",
    sub: "Foam-wrapped & dedicated fleet dispatch",
  },
];

const STATS = [
  { icon: Factory, value: "100%", label: "In-House Coimbatore" },
  { icon: ShieldCheck, value: "304 SS", label: "16–18G Food Grade" },
  { icon: Truck, value: "South India", label: "Dedicated Delivery" },
];

export default function AboutHomeSection() {
  return (
    <section
      id="about-us"
      className="relative bg-[#F4F5F7] py-14 sm:py-20 overflow-hidden"
    >
      {/* Subtle Ambient Background Accent */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#8B1A2B]/[0.04] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#F5B800]/[0.08] blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Interactive Workshop Visual */}
        <motion.div
          initial={{ opacity: 0, x: -28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: "spring", stiffness: 170, damping: 22 }}
          className="lg:col-span-5"
        >
          <div className="group relative overflow-hidden rounded-3xl bg-white p-2.5 shadow-xl ring-1 ring-black/5 transition-all duration-300 hover:ring-2 hover:ring-[#F5B800]/70 hover:shadow-[0_24px_55px_-15px_rgba(139,26,43,0.3)]">
            <div className="relative aspect-[4/3.5] overflow-hidden rounded-2xl bg-[#141416]">
              <img
                src="/images/stalls/workshop_fascia.jpg"
                alt="Vijay Buffet Stall Manufacturing Coimbatore Workshop"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

              {/* Floating Top-Right Studio Pill */}
              <div className="absolute top-3.5 right-3.5 rounded-full bg-[#8B1A2B]/90 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#F5B800] backdrop-blur-md ring-1 ring-[#F5B800]/40 shadow-lg">
                Direct Factory Studio
              </div>

              {/* Frosted Bottom Studio Caption */}
              <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-black/70 px-4 py-3.5 text-white backdrop-blur-md ring-1 ring-white/15">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F5B800]">
                  Neelikonampalayam • Coimbatore
                </p>
                <p className="font-editorial text-lg sm:text-xl font-bold leading-snug">
                  Vijay Ad’s &amp; Buffet Stall Manufacturing
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-semibold text-white/80">
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5">HSG Fiber Laser</span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5">Argon TIG</span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5">24-Hr LED Test</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: About Story, Stats & Hover-Animated Pillars */}
        <motion.div
          initial={{ opacity: 0, x: 28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: "spring", stiffness: 170, damping: 22 }}
          className="lg:col-span-7 space-y-5"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
              About Us • Trust = Trust
            </p>
            <h2 className="font-editorial mt-1 text-3xl sm:text-5xl font-bold tracking-tight text-[#141416] leading-tight">
              Built Under One Roof in{" "}
              <span className="italic text-[#8B1A2B]">Coimbatore.</span>
            </h2>
          </div>

          <p className="text-sm sm:text-[15px] text-[#3F3F46] leading-relaxed text-justify">
            Led by Vijay Prabhu, Vijay Buffet Stall Manufacturing grew out of
            our precision signage &amp; metal fabrication studio in
            Neelikonampalayam, Coimbatore. Every buffet counter, Mughal
            archway, and backlit LED name board is designed, fiber-laser cut,
            TIG-welded, and 24-hour tested in-house — giving wedding caterers
            durable SS 304 quality at direct factory pricing.
          </p>

          {/* 3-Metric Highlight Strip */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  whileHover={{ y: -3 }}
                  className="rounded-2xl bg-white px-3 py-2.5 sm:px-4 sm:py-3 ring-1 ring-black/5 shadow-sm transition hover:ring-[#8B1A2B]/30"
                >
                  <div className="flex items-center gap-1.5 text-[#8B1A2B]">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                    <span className="font-editorial text-lg sm:text-xl font-black text-[#141416]">
                      {stat.value}
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-[#52525B] truncate">
                    {stat.label}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* 4 Interactive Crimson-Gold Hover Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {PILLARS.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  type: "spring",
                  stiffness: 190,
                  damping: 20,
                  delay: idx * 0.07,
                }}
                whileHover={{ y: -4, scale: 1.015 }}
                className="group relative overflow-hidden rounded-2xl bg-white px-4 py-3.5 ring-1 ring-black/5 shadow-sm transition-all duration-300 hover:bg-gradient-to-br hover:from-[#8B1A2B] hover:to-[#4A0A18] hover:ring-[#F5B800]/65 hover:shadow-[0_16px_34px_-10px_rgba(139,26,43,0.4)] cursor-pointer"
              >
                <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />
                <div className="relative z-10 flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8B1A2B] transition-all duration-300 group-hover:scale-110 group-hover:text-[#F5B800]" />
                  <div>
                    <div className="text-xs font-bold text-[#141416] transition-colors duration-300 group-hover:text-white">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#52525B] transition-colors duration-300 group-hover:text-white/80">
                      {item.sub}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/craft"
              className="inline-flex items-center gap-2 rounded-full bg-[#141416] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-[#8B1A2B] hover:scale-[1.02]"
            >
              <span>See Our Manufacturing Process</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/delivery"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#141416] ring-1 ring-black/10 shadow-sm transition hover:bg-[#F5B800] hover:ring-[#F5B800]"
            >
              <Truck className="h-4 w-4 text-[#8B1A2B]" />
              <span>View 3D Delivery</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
