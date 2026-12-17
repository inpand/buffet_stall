import { useRef } from "react";
import { motion, useScroll, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { Truck, ShieldCheck, Clock, MapPin, MessageCircle, ArrowUpRight } from "lucide-react";
import DeliveryScrollStage from "../components/DeliveryScrollStage";
import { BRAND_INFO } from "../data/stallsData";

const COVERAGE_ZONES = [
  {
    region: "Western Tamil Nadu",
    cities: "Coimbatore • Erode • Salem • Tiruppur • Pollachi",
    eta: "Same Day / Next Day Dispatch",
  },
  {
    region: "Chennai & North TN",
    cities: "Chennai • Vellore • Kanchipuram • Pondicherry",
    eta: "2–3 Days Dedicated Transport",
  },
  {
    region: "Central & South TN",
    cities: "Madurai • Trichy • Thanjavur • Tirunelveli • Tuticorin",
    eta: "2–3 Days Dedicated Transport",
  },
  {
    region: "South India Inter-State",
    cities: "Bengaluru • Mysuru • Kochi • Thrissur • Hyderabad",
    eta: "3–5 Days Crate-Protected Fleet",
  },
];

export default function DeliveryPage() {
  const scrollContainerRef = useRef(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: scrollContainerRef,
    offset: ["start start", "end end"],
  });



  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-[#F4F2EC]"
    >
      <div ref={scrollContainerRef}>
        {reduced ? <h1 className="font-editorial px-8 pt-32 pb-10 text-5xl">Buffet stall delivery</h1> :
          <DeliveryScrollStage progress={scrollYProgress} />}
      </div>

      {/* South India Coverage & Packaging Guarantees */}
      <section id="coverage" className="bg-white py-14 sm:py-20 px-4 sm:px-8">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
                Tamil Nadu &amp; South India Logistics
              </p>
              <h2 className="font-editorial mt-1.5 text-3xl sm:text-5xl font-bold tracking-tight text-[#141416]">
                Factory-to-Mandapam{" "}
                <span className="italic text-[#8B1A2B]">Delivery.</span>
              </h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm text-[#52525B]">
              Every buffet stall leaves our Coimbatore workshop with multi-layer foam wrapping, corner guards, and wooden crate bracing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COVERAGE_ZONES.map((zone) => (
              <div
                key={zone.region}
                className="rounded-3xl bg-[#F4F5F7] p-6 ring-1 ring-black/5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#8B1A2B] text-[#F5B800]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <h3 className="font-editorial text-2xl font-bold text-[#141416]">
                    {zone.region}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#52525B]">
                    {zone.cities}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8B1A2B]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{zone.eta}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Packaging & Transit Guarantees Banner */}
          <div
            className="rounded-3xl p-6 sm:p-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl"
            style={{
              background: "linear-gradient(135deg, #6B0F2B 0%, #8B1A2B 55%, #C8102E 100%)",
            }}
          >
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#F5B800]">
                <ShieldCheck className="h-4 w-4" />
                <span>Damage-Free Transit Guarantee</span>
              </div>
              <h3 className="font-editorial text-2xl sm:text-4xl font-bold">
                Schedule Your Stall Dispatch Across South India
              </h3>
              <p className="text-xs sm:text-sm text-white/85">
                Share your catering venue or city — we arrange dedicated transport, unloading guidance, and plug-and-play LED handover.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <a
                href={`${BRAND_INFO.whatsappUrl}?text=${encodeURIComponent(
                  "Hello Vijay Buffet Stall Manufacturing! I want to check delivery availability and transport charges for my city."
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F5B800] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-[#141416] shadow transition hover:scale-105"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Check Delivery Quote</span>
              </a>
              <Link
                to="/stalls"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white/20"
              >
                <Truck className="h-4 w-4" />
                <span>View Stall Book</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
