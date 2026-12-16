import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { useSiteData } from "../hooks/useSiteData";

const CLIENT_REVIEWS = [
  {
    name: "Kishore Catering & Events",
    city: "Coimbatore",
    model: "Royal Gold Jali + LED Name Board",
    quote:
      "The laser-cut jali finish and warm LED glow completely transformed our wedding reception line. Heavy 304 steel top handles full chafing dishes effortlessly.",
  },
  {
    name: "Sri Sai Catering Service",
    city: "Chennai • Red Hills",
    model: "Hexagonal LED Board & 16 ft Stall",
    quote:
      "Delivered on time from Coimbatore with plug-and-play LED wiring and lockable wheels. Setup at the mandapam takes less than 15 minutes.",
  },
  {
    name: "Sree Ragavendra Catering",
    city: "Erode & Salem",
    model: "Mughal Archway Illuminated Stall",
    quote:
      "Direct factory pricing without middlemen, and Vijay’s team customized our catering logo right onto the front archway. Guests keep asking about our counters.",
  },
];

export default function ClientReviewsSection() {
  const siteData = useSiteData();
  const reviews = siteData?.reviews?.length ? siteData.reviews : CLIENT_REVIEWS;

  return (
    <section
      id="client-reviews"
      className="bg-white py-12 sm:py-16 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
              Client Reviews
            </p>
            <h2 className="font-editorial mt-1.5 text-3xl sm:text-5xl font-bold tracking-tight text-[#141416]">
              Trusted by{" "}
              <span className="italic text-[#8B1A2B]">Caterers.</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#3F3F46]">
              Verified installations across Coimbatore, Chennai, Erode, Salem
              &amp; Madurai.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-[#F4F5F7] px-4 py-2 ring-1 ring-black/5">
            <div className="flex items-center gap-0.5 text-[#F5B800]">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>
            <span className="text-xs font-bold text-[#141416]">
              4.9 / 5 • South India Caterers
            </span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <motion.div
              key={rev.name}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                type: "spring",
                stiffness: 180,
                damping: 20,
                delay: idx * 0.08,
              }}
              whileHover={{ y: -5 }}
              className="flex flex-col justify-between rounded-3xl bg-[#F4F5F7] p-6 ring-1 ring-black/5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-0.5 text-[#F5B800]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-[#8B1A2B]/30" />
                </div>

                <p className="text-xs sm:text-sm text-[#3F3F46] leading-relaxed text-justify">
                  “{rev.quote}”
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-black/8">
                <p className="font-editorial text-xl font-bold text-[#141416]">
                  {rev.name}
                </p>
                <p className="text-[11px] font-semibold text-[#8B1A2B] mt-0.5">
                  {rev.city} • {rev.model}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
