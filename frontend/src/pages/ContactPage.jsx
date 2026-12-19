import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, MessageCircle, ExternalLink, Send } from "lucide-react";
import { BRAND_INFO } from "../data/stallsData";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [stallType, setStallType] = useState("2026–27 LED Buffet Stall");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch("/api/enquiries", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, city, stallType, notes }),
    }).catch(() => {
      // Non-blocking: WhatsApp flow continues even if backend is offline
    });

    const msg = `Hello Vijay Buffet Stall Manufacturing!\nName/Catering: ${
      name.trim()
    }\nCity: ${city.trim() || "To be confirmed"}\nRequirement: ${stallType}\nNotes: ${
      notes || "Please share catalog & pricing."
    }`;
    window.open(
      `${BRAND_INFO.whatsappUrl}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-[#F4F5F7] pt-28 sm:pt-32 pb-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8102E]">
            Direct Factory Connect
          </p>
          <h1 className="font-editorial mt-2 text-4xl sm:text-5xl lg:text-6xl font-bold text-[#141416]">
            Visit Our <span className="italic text-[#8B1A2B]">Coimbatore</span>{" "}
            Workshop.
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Walk in to inspect live 304 SS fabrication &amp; HSG CNC laser cutting,
            or send your requirement directly on WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* WhatsApp Quote Builder Form */}
          <motion.form
            initial={{ opacity: 0, y: -26, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ type: "spring", stiffness: 180, damping: 20 }}
            onSubmit={handleSubmit}
            className="lg:col-span-6 min-w-0 rounded-3xl bg-white p-6 sm:p-8 shadow-sm ring-1 ring-black/5 space-y-4"
          >
            <h2 className="font-editorial text-3xl font-bold text-[#141416]">
              Request a Factory Quote
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="text-xs font-bold text-[#52525B]">
                  Your Name / Catering Brand
                </label>
                <input
                  type="text"
                  required pattern=".*\S.*" title="Enter your name or catering brand"
                  id="contact-name" maxLength={150} value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sri Sai Catering"
                  className="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-3 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]"
                />
              </div>
              <div>
                <label htmlFor="contact-city" className="text-xs font-bold text-[#52525B]">
                  City / Delivery Location
                </label>
                <input
                  type="text"
                  id="contact-city" maxLength={100} value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Coimbatore / Chennai"
                  className="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-3 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-stallType" className="text-xs font-bold text-[#52525B]">
                Product Category
              </label>
              <select
                id="contact-stallType" value={stallType}
                onChange={(e) => setStallType(e.target.value)}
                className="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-3 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]"
              >
                <option>2026–27 LED Buffet Stall</option>
                <option>Mughal / Royal Archway Stall</option>
                <option>304 SS Live Counter / Theme Cart</option>
                <option>Custom LED Catering Name Board</option>
                <option>Full Wedding Banquet Setup (Multiple Units)</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-notes" className="text-xs font-bold text-[#52525B]">
                Dimensions / Chafing Dish Count / Notes
              </label>
              <textarea
                rows={4}
                id="contact-notes" maxLength={1500} value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Need 12 ft royal gold stall with 5 chafing dishes + LED name board..."
                className="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-3 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8102E] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#C8102E]/25 transition hover:bg-[#8B1A2B] cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>Continue to WhatsApp</span>
            </button>
          </motion.form>

          {/* Workshop Info + Landmarks + Direct Links */}
          <motion.div
            initial={{ opacity: 0, y: -26, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.1 }}
            className="lg:col-span-6 min-w-0 break-words space-y-6"
          >
            <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm ring-1 ring-black/5 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-[#C8102E] mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#141416]">
                    Coimbatore Manufacturing Unit
                  </h3>
                  <p className="text-xs text-[#52525B] mt-1">{BRAND_INFO.address}</p>
                  <p className="text-[11px] text-[#71717A] mt-0.5">
                    Plus Code: {BRAND_INFO.plusCode} • GPS: {BRAND_INFO.coordinates}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F4F5F7] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#8B1A2B] mb-2">
                  Nearby Landmarks
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#52525B]">
                  {BRAND_INFO.landmarks.map((lm) => (
                    <li key={lm}>• {lm}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={`tel:${BRAND_INFO.phone}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#141416] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#8B1A2B]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{BRAND_INFO.phoneFormatted}</span>
                </a>
                <a
                  href={BRAND_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-bold text-[#141416]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={BRAND_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#F4F5F7] px-5 py-2.5 text-xs font-bold text-[#141416] ring-1 ring-black/10"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open in Google Maps</span>
                </a>
              </div>
            </div>

            {/* Embedded Google Maps Location on Contact Page */}
            <div className="overflow-hidden rounded-3xl bg-white p-2 shadow-sm ring-1 ring-black/5">
              <iframe
                title="Vijay Buffet Stall Manufacturing Coimbatore Location"
                src={BRAND_INFO.mapsEmbedUrl}
                className="h-64 w-full rounded-2xl border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
