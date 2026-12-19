import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageFlip } from "page-flip";
import { ChevronLeft, ChevronRight, Lock, Maximize2, Sparkles } from "lucide-react";
import { BRAND_INFO } from "../data/stallsData";
import "../styles/bookFlip.css";

export default function StallCatalogBook({ stalls, onSelectStall, activeCategoryLabel }) {
  const hostRef = useRef(null);
  const pagesSourceRef = useRef(null);
  const flipRef = useRef(null);
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(0);
  const stallsRef = useRef(stalls);
  const onSelectStallRef = useRef(onSelectStall);

  useEffect(() => {
    stallsRef.current = stalls;
    onSelectStallRef.current = onSelectStall;
  }, [stalls, onSelectStall]);

  // Total pages: Front Cover (1) + 2 pages per stall + Back Cover (1)
  const totalPages = 2 + stalls.length * 2;
  const isFrontCover = currentPage === 0;
  const isBackCover = currentPage >= totalPages - 1;
  const isOpen = !isFrontCover && !isBackCover;
  const coverStateClass = isFrontCover
    ? "is-front-cover"
    : isBackCover
    ? "is-back-cover"
    : "is-open";

  // Build a stable key from stall IDs so PageFlip re-initializes cleanly when filter/search changes
  const stallsKey = stalls.map((s) => s.id).join(",");

  useEffect(() => {
    const host = hostRef.current;
    const source = pagesSourceRef.current;
    if (!host || !source || stallsRef.current.length === 0) return;

    host.innerHTML = "";
    const bookEl = document.createElement("div");
    bookEl.className = "vijay-flipbook";

    Array.from(source.children).forEach((child) => {
      bookEl.appendChild(child.cloneNode(true));
    });
    host.appendChild(bookEl);

    const pageFlip = new PageFlip(bookEl, {
      width: 430,
      height: 580,
      size: "stretch",
      minWidth: 250,
      maxWidth: 440,
      minHeight: 370,
      maxHeight: 600,
      maxShadowOpacity: 0.48,
      showCover: true,
      mobileScrollSupport: false,
      flippingTime: 900,
      usePortrait: true,
      startZIndex: 10,
      autoSize: true,
    });

    pageFlip.loadFromHTML(bookEl.querySelectorAll(".vijay-page"));

    pageFlip.on("flip", (e) => {
      setCurrentPage(e.data);
    });

    const handleHostClick = (e) => {
      const specBtn = e.target.closest("[data-stall-id]");
      if (specBtn) {
        e.preventDefault();
        e.stopPropagation();
        const stallId = specBtn.getAttribute("data-stall-id");
        const found = stallsRef.current.find((s) => s.id === stallId);
        if (found && onSelectStallRef.current) {
          onSelectStallRef.current(found);
        }
        return;
      }

      const routeBtn = e.target.closest("[data-route]");
      if (routeBtn) {
        e.preventDefault();
        e.stopPropagation();
        navigate(routeBtn.getAttribute("data-route"));
      }
    };

    host.addEventListener("click", handleHostClick);
    flipRef.current = pageFlip;
    const resetTimer = setTimeout(() => setCurrentPage(0), 0);

    return () => {
      clearTimeout(resetTimer);
      host.removeEventListener("click", handleHostClick);
      try {
        pageFlip.destroy();
      } catch {
        // Ignore cleanup errors if DOM already detached
      }
      flipRef.current = null;
      host.innerHTML = "";
    };
  }, [stallsKey, navigate]);

  const handlePrev = () => {
    flipRef.current?.flipPrev();
  };

  const handleNext = () => {
    flipRef.current?.flipNext();
  };

  const handleLockBook = () => {
    flipRef.current?.flip(0);
  };

  const currentModelIdx =
    currentPage > 0 && currentPage < totalPages - 1
      ? Math.floor((currentPage - 1) / 2) + 1
      : null;

  const pageLabel =
    currentPage === 0
      ? "Front Cover"
      : currentPage >= totalPages - 1
      ? "Back Cover"
      : `Model ${currentModelIdx} of ${stalls.length} · Pages ${currentPage}–${Math.min(
          currentPage + 1,
          totalPages - 2
        )}`;

  if (stalls.length === 0) {
    return (
      <div className="rounded-3xl border border-[#8B1A2B]/15 bg-white p-12 text-center shadow-sm">
        <p className="font-editorial text-2xl font-bold text-[#141416]">
          No stall models match your search.
        </p>
        <p className="mt-2 text-xs text-[#71717A]">
          Try clearing your search or selecting another category above.
        </p>
      </div>
    );
  }

  return (
    <div className="vijay-book-section py-6 sm:py-8 px-3 sm:px-6 text-[#141416]">
      <div className="vijay-book-glow" />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Top Bar inside Book Stage */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#8B1A2B]/25 bg-[#8B1A2B]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B1A2B]">
            {activeCategoryLabel || "All Models"} · {stalls.length} Designs
          </span>

          {(isOpen || isBackCover) && (
            <button
              type="button"
              onClick={handleLockBook}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8B1A2B]/30 bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8B1A2B] transition hover:bg-[#8B1A2B] hover:text-white cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{isBackCover ? "Close to Cover" : "Lock Book"}</span>
            </button>
          )}
        </div>

        {/* Book Stage */}
        <div className="vijay-book-stage">
          {/* Desktop Previous Button */}
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentPage === 0}
            aria-label="Previous page"
            className="vijay-book-nav-btn hidden md:inline-flex"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          {/* Book Frame + Sliding Bookmark Ribbon */}
          <div className={`vijay-book-frame w-full max-w-[880px] ${coverStateClass}`}>
            <button
              type="button"
              onClick={() => navigate("/customizer")}
              aria-label="Open 3D Customizer"
              title="Customize in 3D"
              className={`vijay-bookmark-tab ${coverStateClass}`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="text-[9px] font-extrabold uppercase tracking-[0.18em] [writing-mode:vertical-rl]">
                3D Studio
              </span>
            </button>

            <div ref={hostRef} className="w-full flex justify-center" />
          </div>

          {/* Desktop Next Button */}
          <button
            type="button"
            onClick={handleNext}
            disabled={currentPage >= totalPages - 1}
            aria-label="Next page"
            className="vijay-book-nav-btn hidden md:inline-flex"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        {/* Floor shadow under the book */}
        <div className="vijay-book-floor" aria-hidden="true" />

        {/* Mobile Controls + Page Indicator */}
        <div className="mt-2 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentPage === 0}
            aria-label="Previous page mobile"
            className="vijay-book-nav-btn md:hidden !w-10 !h-10"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="rounded-full border border-[#8B1A2B]/20 bg-white px-5 py-1.5 text-xs font-semibold tracking-wider text-[#8B1A2B] uppercase shadow-sm">
            {pageLabel}
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={currentPage >= totalPages - 1}
            aria-label="Next page mobile"
            className="vijay-book-nav-btn md:hidden !w-10 !h-10"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Hidden React Template Pages cloned cleanly into PageFlip */}
      <div ref={pagesSourceRef} className="hidden" aria-hidden="true">
        {/* 0: Front Cover (Hard) */}
        <div className="vijay-page vijay-cover" data-density="hard">
          <div className="vijay-cover-border" />
          <div className="vijay-cover-clasp" />

          <div className="relative z-10 flex h-full flex-col items-center justify-between px-8 py-12 text-center">
            <div className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#F5B800]/90">
              Coimbatore Factory Lookbook
            </div>

            <div className="flex flex-col items-center">
              <div className="h-20 w-20 rounded-full bg-white p-1.5 shadow-xl ring-2 ring-[#F5B800] overflow-hidden mb-5">
                <img
                  src="/images/vijay-logo.jpg"
                  alt="Vijay Buffet Stall"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="h-px w-24 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent mb-4" />

              <h3 className="font-editorial text-4xl sm:text-5xl font-bold tracking-[0.12em] text-white">
                VIJAY
              </h3>
              <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.28em] text-[#F5B800]">
                Stall Catalog · {stalls.length} Models
              </p>

              <div className="h-px w-24 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent mt-4" />
            </div>

            <div className="space-y-2">
              <p className="font-editorial italic text-base text-[#FCF8EF]/85">
                Edition 2026–27 · Royal Collection
              </p>
              <span className="inline-block rounded-full border border-[#D4AF37]/45 bg-black/25 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5B800]">
                Click or Drag to Open →
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Spreads: 2 Pages per Stall Model */}
        {stalls.flatMap((stall, idx) => [
          /* Left Page: Stall Photography + Quick Specs Trigger */
          <div key={`${stall.id}-left`} className="vijay-page vijay-paper-left text-[#141416]">
            <div className="flex h-full flex-col justify-between p-4 sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#8B1A2B] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                    {stall.tag}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B1A2B]/70">
                    Model #{String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="mt-2.5 sm:mt-3 overflow-hidden rounded-xl border-2 border-[#D4AF37]/60 bg-[#141416] shadow-md">
                  <img
                    src={stall.image}
                    alt={stall.title}
                    className="h-40 sm:h-64 w-full object-cover"
                  />
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#6E491B]">
                      Starting Price
                    </div>
                    <div className="font-editorial text-2xl font-bold text-[#8B1A2B]">
                      {stall.price}
                    </div>
                  </div>

                  <button
                    type="button"
                    data-stall-id={stall.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#8B1A2B] px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-white shadow transition hover:bg-[#C8102E] cursor-pointer"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>Full Specs</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#8B1A2B]/15 pt-3 text-[11px] text-[#141416]/55">
                <span>Vijay Catalog</span>
                <span className="font-editorial font-bold text-[#8B1A2B]">
                  · {idx * 2 + 1} ·
                </span>
              </div>
            </div>
          </div>,

          /* Right Page: Engineering Details & Materials */
          <div key={`${stall.id}-right`} className="vijay-page vijay-paper-right text-[#141416]">
            <div className="flex h-full flex-col justify-between p-4 sm:p-8">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#8B1A2B]">
                  Engineering Dossier
                </p>
                <h3 className="font-editorial mt-1 text-xl sm:text-3xl font-bold leading-tight text-[#141416]">
                  {stall.title}
                </h3>
                <div className="mt-1.5 sm:mt-2 h-0.5 w-16 bg-gradient-to-r from-[#8B1A2B] to-[#D4AF37]" />

                <div className="mt-3 sm:mt-4 space-y-1.5 sm:space-y-2.5 rounded-xl border border-[#8B1A2B]/15 bg-white/70 p-3 sm:p-3.5 text-[11px] sm:text-xs text-[#141416]/85">
                  <div>
                    <span className="font-bold text-[#8B1A2B]">Steel &amp; Grade: </span>
                    {stall.grade}
                  </div>
                  <div>
                    <span className="font-bold text-[#8B1A2B]">Specifications: </span>
                    {stall.specs}
                  </div>
                  <div>
                    <span className="font-bold text-[#8B1A2B]">Capacity &amp; Setup: </span>
                    {stall.capacity}
                  </div>
                  <div>
                    <span className="font-bold text-[#8B1A2B]">Build Standard: </span>
                    Argon TIG-welded &amp; 24-hr LED tested
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {["SS 304", "HSG CNC", "IP65 LED", "COIMBATORE"].map((pill) => (
                    <span
                      key={pill}
                      className="rounded-full border border-[#9C7430]/45 bg-[#F7ECD7]/80 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#4A2D10]"
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    data-stall-id={stall.id}
                    className="w-full rounded-xl border border-[#8B1A2B]/30 bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#8B1A2B] transition hover:bg-[#8B1A2B] hover:text-white cursor-pointer"
                  >
                    Open Full Specification Sheet →
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#8B1A2B]/15 pt-3 text-[11px] text-[#141416]/55">
                <span>Trust = Trust</span>
                <span className="font-editorial font-bold text-[#8B1A2B]">
                  · {idx * 2 + 2} ·
                </span>
              </div>
            </div>
          </div>,
        ])}

        {/* Last Page: Back Cover (Hard) */}
        <div className="vijay-page vijay-cover" data-density="hard">
          <div className="vijay-cover-border" />
          <div className="relative z-10 flex h-full flex-col items-center justify-between px-8 py-12 text-center">
            <div className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#F5B800]/80">
              Vijay Buffet Stall
            </div>

            <div className="flex flex-col items-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[#540d18] shadow-inner">
                <span className="font-editorial text-2xl font-bold tracking-widest text-[#F5B800]">
                  VBS
                </span>
              </div>
              <p className="font-editorial mt-5 text-2xl font-bold text-white">
                Trust = Trust
              </p>
              <p className="mt-2 max-w-[230px] text-xs leading-relaxed text-white/75">
                Precision Stainless Steel &amp; Luxury Event Fabrication • Coimbatore, Tamil Nadu
              </p>
            </div>

            <div className="space-y-1 text-[11px] text-[#F5B800]/90">
              <div>{BRAND_INFO.phoneFormatted}</div>
              <div className="text-white/60">{BRAND_INFO.instagramHandle}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
