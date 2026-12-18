import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import PreloaderCurtain from "./components/PreloaderCurtain";
import FloatingNavbar from "./components/FloatingNavbar";
import BrandStoryFooter from "./components/BrandStoryFooter";
import ScrollToTop from "./components/ScrollToTop";
import HomePage from "./pages/HomePage";
import StallsPage from "./pages/StallsPage";
import CustomizerPage from "./pages/CustomizerPage";
import CraftPage from "./pages/CraftPage";
import ContactPage from "./pages/ContactPage";
import DeliveryPage from "./pages/DeliveryPage";

function AdminRedirect() {
  window.location.replace("/admin");
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/stalls" element={<StallsPage />} />
        <Route path="/customizer" element={<CustomizerPage />} />
        <Route path="/craft" element={<CraftPage />} />
        <Route path="/delivery" element={<DeliveryPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admin/*" element={<AdminRedirect />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen bg-[#F4F5F7] text-[#141416]">
        <PreloaderCurtain />
        <FloatingNavbar />
        <main>
          <AnimatedRoutes />
        </main>
        <BrandStoryFooter />
      </div>
    </BrowserRouter>
  );
}
