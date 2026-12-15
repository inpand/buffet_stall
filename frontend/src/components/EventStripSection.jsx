import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const STRIP_PHOTOS = [
  { src: "/images/stalls/model_3988.jpg", label: "Grand Swan Arch" },
  { src: "/images/stalls/premium_hall.jpg", label: "Royal Banquet Line" },
  { src: "/images/stalls/board_kishore.jpg", label: "Gold LED Signage" },
  { src: "/images/stalls/model_3990.jpg", label: "Noir & Gold Rings" },
  { src: "/images/stalls/premium_mughal.jpg", label: "Mughal Ivory Arch" },
  { src: "/images/stalls/board_sai.jpg", label: "Hexagonal Name Board" },
  { src: "/images/stalls/premium_cart.jpg", label: "Emerald Theme Cart" },
  { src: "/images/stalls/model_3989.jpg", label: "Pergola 20ft Span" },
];

export default function EventStripSection() {
  return (
    <section className="bg-[#F4F5F7] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Rounded Crimson Showcase Strip (Reel 2 "EVERY NIGHT HAS A MOOD" Motif) */}
        <div
          className="relative overflow-hidden rounded-[2rem] py-8 sm:py-10 text-white shadow-xl"
          style={{
            background:
              "linear-gradient(135deg, #8B1A2B 0%, #C8102E 60%, #7A1424 100%)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-6 sm:px-10 mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#F5B800]">
                Live Installations Across South India
              </p>
              <h2 className="font-editorial mt-1 text-3xl sm:text-4xl font-bold">
                Every Banquet Has a{" "}
                <span className="italic text-[#F5B800]">Signature.</span>
              </h2>
            </div>

            <Link
              to="/stalls"
              className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#8B1A2B] shadow transition hover:bg-[#F5B800] hover:text-[#141416]"
            >
              <span>Browse All 24</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Continuous Auto-Scrolling Photo Strip */}
          <div className="overflow-hidden">
            <div className="animate-marquee flex items-center gap-4 px-4">
              {[...STRIP_PHOTOS, ...STRIP_PHOTOS].map((item, i) => (
                <Link
                  key={i}
                  to="/stalls"
                  className="group relative h-44 w-60 sm:h-48 sm:w-64 shrink-0 overflow-hidden rounded-2xl bg-black/30 ring-1 ring-white/20"
                >
                  <img
                    src={item.src}
                    alt={item.label}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 py-2.5">
                    <p className="text-xs font-bold text-white">{item.label}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
