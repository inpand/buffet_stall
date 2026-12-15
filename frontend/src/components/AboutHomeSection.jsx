import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

const PILLARS = [
  "In-House HSG CNC Fiber Laser Cutting",
  "Certified 16–18G SS 304 Food-Grade Steel",
  "Custom Backlit Catering Name Boards",
  "Direct Factory Pricing • Pan-South India Delivery",
];

export default function AboutHomeSection() {
  return (
    <section
      id="about-us"
      className="bg-[#F4F5F7] py-12 sm:py-16 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Workshop Visual */}
        <motion.div
          initial={{ opacity: 0, x: -28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: "spring", stiffness: 170, damping: 22 }}
          className="lg:col-span-5"
        >
          <div className="relative overflow-hidden rounded-3xl bg-white p-2.5 shadow-lg ring-1 ring-black/5">
            <div className="relative aspect-[4/3.4] overflow-hidden rounded-2xl bg-[#141416]">
              <img
                src="/images/stalls/workshop_fascia.jpg"
                alt="Vijay Buffet Stall Manufacturing Coimbatore Workshop"
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-black/75 px-4 py-3 text-white backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F5B800]">
                  Neelikonampalayam • Coimbatore
                </p>
                <p className="font-editorial text-lg font-bold">
                  Vijay Ad’s &amp; Buffet Stall Manufacturing
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: About Story & Pillars */}
        <motion.div
          initial={{ opacity: 0, x: 28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: "spring", stiffness: 170, damping: 22 }}
          className="lg:col-span-7 space-y-4"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
            About Us • Trust = Trust
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight text-[#141416] leading-tight">
            Built Under One Roof in{" "}
            <span className="italic text-[#8B1A2B]">Coimbatore.</span>
          </h2>

          <p className="text-sm sm:text-[15px] text-[#3F3F46] leading-relaxed text-justify">
            Led by Vijay Prabhu, Vijay Buffet Stall Manufacturing grew out of
            our precision signage &amp; metal fabrication studio in
            Neelikonampalayam, Coimbatore. Every buffet counter, Mughal
            archway, and backlit LED name board is designed, fiber-laser cut,
            TIG-welded, and 24-hour tested in-house — giving wedding caterers
            durable SS 304 quality at direct factory pricing.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {PILLARS.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 text-xs font-semibold text-[#141416] ring-1 ring-black/5 shadow-sm"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8B1A2B]" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link
              to="/craft"
              className="inline-flex items-center gap-2 rounded-full bg-[#141416] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#8B1A2B]"
            >
              <span>See Our Manufacturing Process</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
