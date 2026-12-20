import { useState } from "react";
import { NavLink, Outlet, Navigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, ShoppingBag, Package, Star, MessageSquare,
  Settings, LogOut, Menu, X, ExternalLink, Loader2,
} from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuth";
import ThemeToggle from "../../components/ThemeToggle";
import LanguageToggle from "../../components/LanguageToggle";
import { useLang } from "../../context/LanguageContext";

const navDefs = [
  { to: "/admin", key: "admin.nav.dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", key: "admin.nav.orders", icon: ShoppingBag },
  { to: "/admin/product", key: "admin.nav.product", icon: Package },
  { to: "/admin/reviews", key: "admin.nav.reviews", icon: Star },
  { to: "/admin/enquiries", key: "admin.nav.enquiries", icon: MessageSquare },
  { to: "/admin/settings", key: "admin.nav.settings", icon: Settings },
];

export default function AdminLayout() {
  const { admin, checking, logout } = useAdminAuth();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const nav = navDefs.map((n) => ({ ...n, label: t(n.key) }));

  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <Loader2 size={26} className="animate-spin text-gold-ui" />
      </div>
    );
  }
  if (!admin) return <Navigate to="/admin/login" replace />;

  const SideContent = () => (
    <>
      <div className="mb-8 flex items-center gap-2.5 px-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-on-ink text-fg">
          <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M8 4h4a4 4 0 0 1 4 4v12" />
            <circle cx="16" cy="6" r="1.4" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-on-ink">Gajju Admin</p>
          <p className="text-[11px] text-on-ink/40">Digital Stick</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm transition-all duration-200 ${
                isActive
                  ? "bg-on-ink/10 font-medium text-on-ink shadow-[inset_2px_0_0_0_var(--color-gold)]"
                  : "text-on-ink/50 hover:bg-on-ink/6 hover:text-on-ink/85"
              }`
            }
          >
            <n.icon size={18} strokeWidth={1.7} />
            {n.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6 border-t border-on-ink/10 pt-4">
        <Link
          to="/" target="_blank"
          className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm text-on-ink/50 transition-colors hover:bg-on-ink/6 hover:text-on-ink/85"
        >
          <ExternalLink size={17} strokeWidth={1.7} /> {t("admin.viewSite")}
        </Link>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm text-on-ink/50 transition-colors hover:bg-danger/15 hover:text-danger"
        >
          <LogOut size={17} strokeWidth={1.7} /> {t("admin.logout")}
        </button>
        <div className="mt-3 flex items-center justify-between gap-2 px-3.5">
          <p className="truncate text-[11px] text-on-ink/30">{admin.email}</p>
          <div className="flex items-center gap-1.5">
            <LanguageToggle tone="dark" compact className="!h-9 !w-9" />
            <ThemeToggle tone="dark" className="!h-9 !w-9" />
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-bg">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-on-ink/8 bg-ink px-4 py-6 lg:flex">
        <SideContent />
      </aside>

      {/* Mobile topbar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-fg/8 bg-bg/90 px-4 py-3 backdrop-blur-xl lg:hidden">
        <span className="font-display text-lg font-semibold">Gajju Admin</span>
        <div className="flex items-center gap-2">
        <LanguageToggle compact />
        <ThemeToggle />
        <button onClick={() => setOpen(true)} aria-label={t("nav.menu")}
                className="grid h-10 w-10 place-items-center rounded-full border border-fg/12">
          <Menu size={19} />
        </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-72 flex-col border-r border-on-ink/8 bg-ink px-4 py-6"
            >
              <button onClick={() => setOpen(false)} aria-label={t("common.close")}
                      className="absolute right-4 top-5 grid h-9 w-9 place-items-center rounded-full border border-on-ink/15 text-on-ink">
                <X size={17} />
              </button>
              <SideContent />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
