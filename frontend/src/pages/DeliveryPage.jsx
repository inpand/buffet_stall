import { useRef, useState } from "react";
import { motion, useScroll, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, MessageCircle, ArrowUpRight } from "lucide-react";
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
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [today] = useState(() => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" }));
  const cities = COVERAGE_ZONES.flatMap(zone => zone.cities.split(" \u2022 "));
  const enquiry = [
    "Hello Vijay, I need road delivery for a buffet stall to " + city.trim() + ".",
    date && "Preferred arrival date: " + date,
    "Could you confirm availability, transport charges and unloading arrangements?",
  ].filter(Boolean).join("\n");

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

      <section id="coverage" className="scroll-mt-16 bg-[#fffdf8] px-[6%] py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <div>
            <p className="delivery-label">Road delivery &nbsp; / &nbsp; South India</p>
            <h2 className="font-editorial mt-4 text-4xl tracking-tight sm:text-6xl">Where we <em className="text-[#891931]">deliver.</em></h2>
            <p className="my-6 max-w-lg text-sm leading-relaxed text-stone-600">Select a city to start your enquiry. Timing varies by route, order size and venue access.</p>
            {COVERAGE_ZONES.map(zone => (
              <div key={zone.region} className="border-t border-stone-200 py-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-editorial text-2xl">{zone.region}</h3>
                  <span className="flex items-center gap-1 text-xs text-[#891931]"><Clock size={13}/>{zone.eta}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4">
                  {zone.cities.split(" \u2022 ").map(name => (
                    <a key={name} href="#delivery-quote" onClick={() => setCity(name)}
                      className="py-2 text-sm text-stone-600 underline-offset-4 hover:text-[#891931] hover:underline aria-current:font-bold aria-current:text-[#891931]"
                      aria-current={name === city ? "true" : undefined}>{name}</a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <form id="delivery-quote" action={BRAND_INFO.whatsappUrl} method="get" target="_blank" rel="noopener noreferrer"
            className="scroll-mt-24 rounded-3xl bg-[#681329] p-7 text-[#fffaf0] sm:p-10 lg:sticky lg:top-28">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#efcb89]">From our Coimbatore workshop</p>
            <h2 className="font-editorial mt-5 text-4xl leading-tight">Check transport charges</h2>
            <label className="mt-7 block text-sm">Delivery city or town
              <input required pattern=".*\S.*" list="delivery-cities" autoComplete="address-level2" value={city} onChange={e=>setCity(e.target.value)}
                placeholder="Enter your destination" className="mt-2 block w-full rounded-xl bg-white p-3 text-base text-stone-900"/>
            </label>
            <datalist id="delivery-cities">{cities.map(name=><option key={name} value={name}/>)}</datalist>
            <label className="mt-5 block text-sm">Preferred arrival date (optional)
              <input type="date" min={today} value={date} onChange={e=>setDate(e.target.value)}
                className="mt-2 block w-full min-w-0 rounded-xl bg-white p-3 text-base text-stone-900"/>
            </label>
            <input type="hidden" name="text" value={enquiry}/>
            <button className="mt-7 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f8d384] px-3 py-4 text-sm font-bold text-[#37131b] hover:bg-[#ffe6ae]">
              <MessageCircle size={18}/>Get a quote on WhatsApp
            </button>
            <p className="mt-4 text-xs leading-relaxed text-white/80">Review your message in WhatsApp and add the stall model or venue address before sending.</p>
            <Link to="/stalls" className="mt-6 inline-flex items-center gap-1 text-sm">Browse stall models <ArrowUpRight size={15}/></Link>
          </form>
        </div>
      </section>
    </motion.div>
  );
}
