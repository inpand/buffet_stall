import { useState } from "react";
import { motion } from "framer-motion";
import { Star, Quote, BadgeCheck } from "lucide-react";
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
  const [focusedIdx, setFocusedIdx] = useState(null);

  return (
    <section
      id="client-reviews"
      className="relative bg-white py-14 sm:py-20 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"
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

          <motion.div
            whileHover={{ scale: 1.03 }}
            className="inline-flex items-center gap-2.5 self-start sm:self-auto rounded-full bg-[#F4F5F7] px-4 py-2 ring-1 ring-black/5 shadow-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <div className="flex items-center gap-0.5 text-[#F5B800]">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>
            <span className="text-xs font-bold text-[#141416]">
              4.9 / 5 • South India Caterers
            </span>
          </motion.div>
        </motion.div>

        {/* 3D Perspective Unfold + Spotlight Focus Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
          style={{ perspective: "1200px" }}
        >
          {reviews.map((rev, idx) => {
            const isFocused = focusedIdx === idx;
            const isDimmed = focusedIdx !== null && focusedIdx !== idx;
            const tiltY = idx === 0 ? -12 : idx === 2 ? 12 : 0;

            return (
              <motion.div
                key={rev.name}
                initial={{
                  opacity: 0,
                  rotateX: 26,
                  rotateY: tiltY,
                  y: 42,
                  scale: 0.92,
                }}
                whileInView={{
                  opacity: 1,
                  rotateX: 0,
                  rotateY: 0,
                  y: 0,
                  scale: 1,
                }}
                viewport={{ once: true, amount: 0.15 }}
                animate={{
                  scale: isFocused ? 1.03 : isDimmed ? 0.97 : 1,
                  opacity: isDimmed ? 0.62 : 1,
                  y: isFocused ? -8 : 0,
                }}
                transition={{
                  type: "spring",
                  stiffness: 170,
                  damping: 20,
                  delay: focusedIdx === null ? idx * 0.12 : 0,
                }}
                onMouseEnter={() => setFocusedIdx(idx)}
                onMouseLeave={() => setFocusedIdx(null)}
                onClick={() => setFocusedIdx(isFocused ? null : idx)}
                style={{ transformStyle: "preserve-3d" }}
                className={`group relative overflow-hidden flex flex-col justify-between rounded-3xl p-6 cursor-pointer transition-colors duration-300 ${
                  isFocused
                    ? "bg-[#141416] text-white ring-2 ring-[#F5B800]/80 shadow-[0_26px_55px_-12px_rgba(20,20,22,0.45)]"
                    : "bg-[#F4F5F7] text-[#141416] ring-1 ring-black/5 shadow-sm"
                }`}
              >
                {/* Animated Top Gold Hairline Reveal on Focus */}
                <div
                  className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#C8102E] via-[#F5B800] to-[#C8102E] transition-transform duration-300 origin-center ${
                    isFocused ? "scale-x-100" : "scale-x-0"
                  }`}
                />

                <div>
                  <div className="flex items-center justify-between mb-4">
                    {/* Sequential Pop-In 5 Stars */}
                    <div className="flex items-center gap-0.5 text-[#F5B800]">
                      {[...Array(5)].map((_, starIdx) => (
                        <motion.span
                          key={starIdx}
                          initial={{ opacity: 0, scale: 0 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{
                            type: "spring",
                            stiffness: 340,
                            damping: 14,
                            delay: 0.25 + idx * 0.1 + starIdx * 0.055,
                          }}
                        >
                          <Star className="h-3.5 w-3.5 fill-current" />
                        </motion.span>
                      ))}
                    </div>

                    <motion.div
                      animate={{ rotate: isFocused ? -10 : 0, scale: isFocused ? 1.15 : 1 }}
                      transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    >
                      <Quote
                        className={`h-6 w-6 transition-colors duration-300 ${
                          isFocused ? "text-[#F5B800]" : "text-[#8B1A2B]/30"
                        }`}
                      />
                    </motion.div>
                  </div>

                  <p
                    className={`text-xs sm:text-sm leading-relaxed text-justify transition-colors duration-300 ${
                      isFocused ? "text-white/90" : "text-[#3F3F46]"
                    }`}
                  >
                    “{rev.quote}”
                  </p>
                </div>

                <div
                  className={`mt-5 pt-4 border-t transition-colors duration-300 ${
                    isFocused ? "border-white/15" : "border-black/8"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`font-editorial text-xl font-bold transition-colors duration-300 ${
                        isFocused ? "text-white" : "text-[#141416]"
                      }`}
                    >
                      {rev.name}
                    </p>
                    <BadgeCheck
                      className={`h-4 w-4 shrink-0 transition-colors duration-300 ${
                        isFocused ? "text-[#F5B800]" : "text-[#8B1A2B]/60"
                      }`}
                    />
                  </div>
                  <p
                    className={`text-[11px] font-semibold mt-0.5 transition-colors duration-300 ${
                      isFocused ? "text-[#F5B800]" : "text-[#8B1A2B]"
                    }`}
                  >
                    {rev.city} • {rev.model}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
