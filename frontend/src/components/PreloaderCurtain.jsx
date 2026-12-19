import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

export default function PreloaderCurtain() {
  const [visible, setVisible] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 650);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader-curtain"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{
            clipPath: "ellipse(140% 0% at 50% 0%)",
            transition: { duration: 0.55, ease: [0.77, 0, 0.175, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
          style={{
            background:
              "radial-gradient(circle at 30% 25%, #C8102E 0%, #8B1A2B 52%, #4A0A18 100%)",
          }}
        >
          {/* Subtle draped silk sheen lines */}
          <motion.div
            initial={{ opacity: 0.15, x: "-10%" }}
            animate={{ opacity: 0.35, x: "10%" }}
            transition={{ duration: 1.3, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "repeating-linear-gradient(115deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 36px)",
            }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center text-center px-6"
          >
            <div className="mb-5 flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-3xl border-2 border-[#F5B800] bg-white p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
              <img
                src="/images/vijay-logo.jpg"
                alt="Vijay Buffet Stall Logo"
                className="h-full w-full object-contain"
              />
            </div>

            <motion.p
              initial={{ opacity: 0, letterSpacing: "0.3em" }}
              animate={{ opacity: 1, letterSpacing: "0.24em" }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-[11px] font-semibold uppercase text-[#F5B800]"
            >
              Coimbatore • Manufacturing Studio
            </motion.p>

            <h1 className="font-editorial mt-2 text-5xl font-bold tracking-wide text-white sm:text-6xl">
              VIJAY
            </h1>
            <p className="mt-1 text-xs font-medium tracking-[0.22em] text-white/80 uppercase">
              Buffet Stall Manufacturing • Trust = Trust
            </p>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.0, delay: 0.15, ease: "easeInOut" }}
              className="mt-6 h-[2px] w-40 origin-left rounded-full bg-gradient-to-r from-[#F5B800] via-white to-[#F5B800]"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
