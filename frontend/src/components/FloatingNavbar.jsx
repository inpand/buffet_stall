import { useState } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Stall Catalog", to: "/stalls" },
  { label: "Customizer", to: "/customizer" },
  { label: "Delivery", to: "/delivery" },
  { label: "Our Craft", to: "/craft" },
  { label: "Contact", to: "/contact" },
];

export default function FloatingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const isScrolled = latest > 36;
    if (isScrolled !== scrolled) setScrolled(isScrolled);
  });

  return (
    <motion.header
      onKeyDown={(event) => { if (event.key === "Escape") setMobileOpen(false) }}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed left-0 right-0 z-50 flex justify-center pointer-events-none transition-all duration-300 ease-out ${
        scrolled ? "top-0 px-0" : "top-4 px-3 sm:px-6"
      }`}
    >
      <nav
        className={`pointer-events-auto flex items-center justify-between gap-2 sm:gap-4 bg-[#8B1A2B]/95 text-white backdrop-blur-md w-full transition-all duration-300 ease-out ${
          scrolled
            ? "max-w-full rounded-none px-4 sm:px-8 py-2.5 shadow-[0_8px_30px_rgba(139,26,43,0.35)] border-b border-white/15"
            : "max-w-5xl rounded-full px-2.5 py-2 shadow-[0_14px_40px_rgba(139,26,43,0.35)] ring-1 ring-white/15"
        }`}
      >
        {/* Left Brand Badge */}
        <NavLink
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 rounded-full bg-white/10 pr-3.5 pl-1 py-1 transition hover:bg-white/20 shrink-0"
        >
          <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white p-1 shadow-md ring-2 ring-[#F5B800] overflow-hidden shrink-0">
            <img
              src="/images/vijay-logo.jpg"
              alt="Vijay Buffet Stall Logo"
              className="h-full w-full object-contain"
            />
          </span>
          <div className="leading-none">
            <span className="font-editorial block text-base sm:text-lg font-bold tracking-wider text-white">
              VIJAY
            </span>
            <span className="hidden sm:block text-[9px] font-semibold tracking-[0.18em] text-[#F5B800] uppercase">
              Buffet Stall
            </span>
          </div>
        </NavLink>

        {/* Center Multi-Page Nav Links */}
        <div className="hidden lg:flex items-center gap-1 lg:gap-1.5 text-xs font-medium text-white/85">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 transition ${
                  isActive
                    ? "bg-white text-[#8B1A2B] font-bold shadow-sm"
                    : "hover:bg-white/15 hover:text-white"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Right Actions: Yellow CTA Pill + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 pr-0.5 sm:pr-1 shrink-0">
          <NavLink
            to="/customizer"
            onClick={() => setMobileOpen(false)}
            className="whitespace-nowrap rounded-full bg-[#F5B800] px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-[#141416] shadow-sm transition hover:scale-105 hover:bg-[#ffd038]"
          >
            Get Quote
          </NavLink>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            className="pointer-events-auto lg:hidden absolute top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto left-4 right-4 rounded-3xl bg-[#8B1A2B]/98 p-3 text-white shadow-2xl ring-1 ring-white/15 backdrop-blur-md flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive ? "bg-white text-[#8B1A2B]" : "text-white/90 hover:bg-white/10"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
