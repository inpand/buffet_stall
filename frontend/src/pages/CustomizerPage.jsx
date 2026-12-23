import { useState } from "react";
import "./customizer.css";
import { Check, MessageCircle, Copy, ChevronRight, RotateCcw, Box, Image as Photo, Sparkles } from "lucide-react";
import { BRAND_INFO, CUSTOMIZER_FINISHES } from "../data/stallsData";
import { useSiteData } from "../hooks/useSiteData";
import Customizer3DStage from "../components/Customizer3DStage";

const LENGTH_OPTIONS = [
  { id: "6ft", label: "6 ft Module", sub: "2 Chafing Dishes · 180W" },
  { id: "8ft", label: "8 ft Compact", sub: "3 Chafing Dishes · 240W" },
];

const STEEL_GRADES = [
  { id: "ss304", label: "Certified SS 304 (16G Top)", sub: "Food-Grade Heavy Duty" },
  { id: "ss202", label: "Event SS 202 (18G Top)", sub: "Standard Banquet Grade" },
];

const LED_MODES = [
  { id: "warm", label: "Warm Gold", swatch: "#FFB830", sub: "2700K Royal Glow" },
  { id: "white", label: "Ice White", swatch: "#E0F2FE", sub: "6500K Crisp Daylight" },
  { id: "crimson", label: "Crimson", swatch: "#F43F5E", sub: "Signature Wine Accent" },
  { id: "emerald", label: "Emerald", swatch: "#10B981", sub: "Rich Jewel Tone" },
  { id: "rgbw", label: "DMX RGBW", swatch: "conic-gradient(#F43F5E, #F5B800, #10B981, #38BDF8, #F43F5E)", sub: "Programmable Spectrum" },
];

const tabs = ["Finish", "Build", "Lighting", "Extras"];

export default function CustomizerPage() {
  const [step, setStep] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const [photo, setPhoto] = useState(false);
  const siteData = useSiteData();
  const finishes = siteData?.customizer_finishes?.length
    ? CUSTOMIZER_FINISHES.map((localFin) => {
        const liveFin = siteData.customizer_finishes.find((f) => f.id === localFin.id);
        return liveFin ? { ...localFin, ...liveFin } : localFin;
      })
    : CUSTOMIZER_FINISHES;
  const [selectedFinish, setSelectedFinish] = useState(CUSTOMIZER_FINISHES[0]);
  const activeFinish = finishes.find((f) => f.id === selectedFinish.id) || selectedFinish;
  const [selectedLength, setSelectedLength] = useState(LENGTH_OPTIONS[1]);
  const [selectedGrade, setSelectedGrade] = useState(STEEL_GRADES[0]);
  const [selectedLed, setSelectedLed] = useState(LED_MODES[0]);
  const [ledBrightness, setLedBrightness] = useState(85);
  const [includeNameBoard, setIncludeNameBoard] = useState(true);
  const [includeInduction, setIncludeInduction] = useState(false);
  const [cateringName, setCateringName] = useState("");
  const [copied, setCopied] = useState(false);

  const specText = `Vijay Buffet Stall Manufacturing — Custom 3D Spec\n• Finish: ${activeFinish.name}\n• Module: ${selectedLength.label} (${selectedLength.sub})\n• Steel: ${selectedGrade.label}\n• LED: ${selectedLed.label} (${ledBrightness}%)\n• Induction Cutouts: ${includeInduction ? "Yes" : "No"}\n• Name Board: ${includeNameBoard ? `Yes (${cateringName || "Custom"})` : "No"}`;

  const handleCopySpec = async () => {
    try {
      await navigator.clipboard.writeText(specText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy your specifications", specText);
    }
  };

  const handleLogQuote = () => {
    fetch("/api/customizer-quotes", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        catering_name: includeNameBoard ? cateringName.trim() : "",
        finish_name: activeFinish.name,
        length_label: selectedLength.label,
        steel_grade: selectedGrade.label,
        led_mode: selectedLed.label,
        led_brightness: ledBrightness,
        include_name_board: includeNameBoard,
        include_induction: includeInduction,
        estimated_total: 0,
      }),
    }).catch(() => {
      // Non-blocking if PHP backend is offline
    });
  };

  function reset() {
    setSelectedFinish(finishes[0]);
    setSelectedLength(LENGTH_OPTIONS[1]);
    setSelectedGrade(STEEL_GRADES[0]);
    setSelectedLed(LED_MODES[0]);
    setLedBrightness(85);
    setIncludeNameBoard(true);
    setIncludeInduction(false);
    setCateringName("");
    setStep(0);
    setPhoto(false);
  }

  function choices(options, current, select) {
    return (
      <div className="cs-options">
        {options.map((item) => (
          <button
            key={item.id}
            aria-pressed={current.id === item.id}
            onClick={() => {
              select(item);
              setPhoto(false);
            }}
          >
            {item.swatch && <i style={{ background: item.swatch }} />}
            <span>
              {item.label}
              <small>{item.sub}</small>
            </span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <section className="cs">
      <header>
        <div>
          <small>3D DESIGN STUDIO</small>
          <h1 className="font-editorial">
            Design your <em>buffet stall</em>
          </h1>
        </div>
        <button onClick={reset}>
          <RotateCcw /> Reset
        </button>
      </header>
      <div className="cs-layout">
        <div className="cs-preview">
          <div className="cs-row">
            <strong>{activeFinish.name}</strong>
            {!unavailable && (
              <button onClick={() => setPhoto(!photo)}>
                {photo ? (
                  <>
                    <Box /> View 3D
                  </>
                ) : (
                  <>
                    <Photo /> View photo
                  </>
                )}
              </button>
            )}
          </div>
          <Customizer3DStage
            finishId={activeFinish.id}
            finishName={activeFinish.name}
            unavailable={unavailable}
            onUnavailable={setUnavailable}
            image={activeFinish.image}
            photo={photo}
            lengthId={selectedLength.id}
            gradeId={selectedGrade.id}
            ledId={selectedLed.id}
            ledBrightness={ledBrightness}
            includeNameBoard={includeNameBoard}
            includeInduction={includeInduction}
            cateringName={cateringName.trim()}
          />
        </div>
        <div className="cs-panel">
          <div className="cs-tabs">
            {tabs.map((tab, i) => (
              <button key={tab} aria-pressed={step === i} onClick={() => setStep(i)}>
                {tab}
              </button>
            ))}
          </div>
          <div className="cs-body">
            {step === 0 && (
              <>
                <h2>Choose a finish</h2>
                <div className="cs-options cs-finishes">
                  {finishes.map((f) => (
                    <button
                      key={f.id}
                      aria-pressed={activeFinish.id === f.id}
                      onClick={() => setSelectedFinish(f)}
                    >
                      <i style={{ background: f.swatch }}>
                        {activeFinish.id === f.id && <Check />}
                      </i>
                      <span>
                        {f.name}
                        <small>Signature 304 SS</small>
                      </span>
                    </button>
                  ))}
                </div>
                <p>{activeFinish.desc}</p>
              </>
            )}
            {step === 1 && (
              <>
                <h2>Counter module</h2>
                {choices(LENGTH_OPTIONS, selectedLength, setSelectedLength)}
                <h2>Steel grade</h2>
                {choices(STEEL_GRADES, selectedGrade, setSelectedGrade)}
              </>
            )}
            {step === 2 && (
              <>
                <h2>LED colour</h2>
                {choices(LED_MODES, selectedLed, setSelectedLed)}
                <label>
                  Brightness <b>{ledBrightness}%</b>
                  <input
                    type="range"
                    min="30"
                    max="100"
                    value={ledBrightness}
                    onChange={(e) => {
                      setLedBrightness(+e.target.value);
                      setPhoto(false);
                    }}
                  />
                </label>
              </>
            )}
            {step === 3 && (
              <>
                <h2>Optional extras</h2>
                <label>
                  <input
                    type="checkbox"
                    checked={includeNameBoard}
                    onChange={(e) => {
                      setIncludeNameBoard(e.target.checked);
                      setPhoto(false);
                    }}
                  />{" "}
                  Backlit Name Board <b>Custom</b>
                </label>
                {includeNameBoard && (
                  <input
                    type="text"
                    aria-label="Name on board"
                    placeholder="Your catering name"
                    maxLength={22}
                    value={cateringName}
                    onChange={(e) => {
                      setCateringName(e.target.value);
                      setPhoto(false);
                    }}
                  />
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={includeInduction}
                    onChange={(e) => {
                      setIncludeInduction(e.target.checked);
                      setPhoto(false);
                    }}
                  />{" "}
                  Induction Cutouts <b>Flush Top</b>
                </label>
              </>
            )}
            {step < 3 && (
              <button className="cs-next" onClick={() => setStep(step + 1)}>
                Next · {tabs[step + 1]} <ChevronRight />
              </button>
            )}
          </div>
          <div className="cs-bill">
            <details>
              <summary>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles /> Custom Spec Summary
                </span>
                <strong>{selectedLength.label}</strong>
              </summary>
              {[
                ["Finish", activeFinish.name],
                ["Module", selectedLength.sub],
                ["Steel", selectedGrade.label],
                ["Lighting", `${selectedLed.label} · ${ledBrightness}%`],
                ["Name Board", includeNameBoard ? cateringName.trim() || "Custom Backlit" : "None"],
                ["Induction", includeInduction ? "Flush Cutouts" : "Standard Deck"],
              ].map(([label, val]) => (
                <div className="cs-row" key={label}>
                  <span>{label}</span>
                  <b>{val}</b>
                </div>
              ))}
            </details>
            <small>Direct Coimbatore Workshop • Expand summary for full specs</small>
            <div className="cs-row">
              <a
                href={BRAND_INFO.whatsappUrl + "?text=" + encodeURIComponent(specText)}
                target="_blank"
                rel="noreferrer"
                onClick={handleLogQuote}
              >
                <MessageCircle /> Request Quote
              </a>
              <button onClick={handleCopySpec}>
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy specs"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
