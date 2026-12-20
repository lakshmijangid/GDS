import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import { SiteProvider, useSite } from "./context/SiteContext";
import { useLang } from "./context/LanguageContext";
import { AdminAuthProvider } from "./context/AdminAuth";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ToastProvider } from "./components/Toast";
import SmoothScroll from "./components/SmoothScroll";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import FloatingActions from "./components/FloatingActions";
import StickyBuyBar from "./components/StickyBuyBar";

import Home from "./pages/Home";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import TrackOrder from "./pages/TrackOrder";
import NotFound from "./pages/NotFound";

import AdminLogin from "./pages/admin/Login";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Orders from "./pages/admin/Orders";
import ProductEditor from "./pages/admin/ProductEditor";
import ReviewsAdmin from "./pages/admin/ReviewsAdmin";
import EnquiriesAdmin from "./pages/admin/EnquiriesAdmin";
import SettingsAdmin from "./pages/admin/SettingsAdmin";

/* Public site ka shell — navbar, footer, floating buttons */
function SiteShell({ children, showBuyBar = false }) {
  const { loading, error } = useSite();
  const { t } = useLang();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <div className="text-center">
          <div className="mx-auto mb-5 h-11 w-11 animate-spin rounded-full border-2 border-fg/15 border-t-gold" />
          <p className="text-sm text-fg-muted">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg px-6">
        <div className="max-w-md text-center">
          <h1 className="mb-3 font-display text-2xl font-semibold">{t("error.siteFailed")}</h1>
          <p className="mb-6 text-fg-muted">{error}</p>
          <button onClick={() => window.location.reload()} className="btn-primary">
            {t("common.retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <FloatingActions />
      {showBuyBar && <StickyBuyBar />}
    </>
  );
}

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <ThemeProvider>
    <LanguageProvider>
    <ToastProvider>
      <SmoothScroll enabled={!isAdmin} />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* ---------- Public site ---------- */}
          <Route
            path="/"
            element={
              <SiteProvider>
                <SiteShell showBuyBar><Home /></SiteShell>
              </SiteProvider>
            }
          />
          <Route
            path="/checkout"
            element={
              <SiteProvider>
                <Checkout />
              </SiteProvider>
            }
          />
          <Route
            path="/order-success"
            element={
              <SiteProvider>
                <OrderSuccess />
              </SiteProvider>
            }
          />
          <Route
            path="/track"
            element={
              <SiteProvider>
                <TrackOrder />
              </SiteProvider>
            }
          />

          {/* ---------- Admin ---------- */}
          <Route
            path="/admin/login"
            element={
              <AdminAuthProvider>
                <AdminLogin />
              </AdminAuthProvider>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminAuthProvider>
                <AdminLayout />
              </AdminAuthProvider>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="orders" element={<Orders />} />
            <Route path="product" element={<ProductEditor />} />
            <Route path="reviews" element={<ReviewsAdmin />} />
            <Route path="enquiries" element={<EnquiriesAdmin />} />
            <Route path="settings" element={<SettingsAdmin />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </ToastProvider>
    </LanguageProvider>
    </ThemeProvider>
  );
}
