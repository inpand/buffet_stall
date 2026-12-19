import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import PreloaderCurtain from "./components/PreloaderCurtain";
import FloatingNavbar from "./components/FloatingNavbar";
import BrandStoryFooter from "./components/BrandStoryFooter";
import ScrollToTop from "./components/ScrollToTop";
import HomePage from "./pages/HomePage";

const StallsPage = lazy(() => import("./pages/StallsPage"));
const CustomizerPage = lazy(() => import("./pages/CustomizerPage"));
const CraftPage = lazy(() => import("./pages/CraftPage"));
const DeliveryPage = lazy(() => import("./pages/DeliveryPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));

function AdminRedirect() {
  useEffect(() => {
    window.location.replace("/admin");
  }, []);
  return null;
}

function RouteFallback() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#F4F5F7]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#8B1A2B] border-t-transparent" />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<RouteFallback />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/stalls" element={<StallsPage />} />
          <Route path="/customizer" element={<CustomizerPage />} />
          <Route path="/craft" element={<CraftPage />} />
          <Route path="/delivery" element={<DeliveryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin/*" element={<AdminRedirect />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Suspense>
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
