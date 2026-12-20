import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone, PackageSearch } from "lucide-react";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";

const linkDefs = [
  { key: "nav.features", href: "/#features" },
  { key: "nav.how", href: "/#how" },
  { key: "nav.reviews", href: "/#reviews" },
  { key: "nav.faq", href: "/#faq" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { settings } = useSite();
  const { t } = useLang();
  const { pathname } = useLocation();
  const links = linkDefs.map((l) => ({ ...l, label: t(l.key) }));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <motion.header
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "glass py-3" : "py-5"
        }`}
      >
        <nav className="container-x flex items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" className="group flex items-center gap-2.5" aria-label={t("nav.home")}>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-navy-700 to-navy-950 text-gold-light shadow-sm ring-1 ring-gold/30 transition-transform duration-500 group-hover:rotate-6">
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M8 4h4a4 4 0 0 1 4 4v12" />
                <circle cx="16" cy="6" r="1.4" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="font-display text-lg font-semibold leading-none tracking-tight">
              Gajju<span className="text-gold-deep">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="relative text-[15px] text-fg-muted transition-colors hover:text-fg
                           after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0
                           after:bg-gold after:transition-all after:duration-300 hover:after:w-full"
              >
                {l.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle className="hidden md:inline-flex" />
            <LanguageToggle compact className="md:hidden" />
            <ThemeToggle />

            <Link
              to="/track"
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm text-fg-muted
                         transition-colors hover:bg-surface hover:text-fg sm:inline-flex"
            >
              <PackageSearch size={16} /> {t("nav.track")}
            </Link>

            {settings?.phone && (
              <a
                href={`tel:${settings.phone}`}
                className="hidden items-center gap-2 rounded-full border border-fg/15 px-4 py-2.5
                           text-sm font-medium transition-all hover:border-fg hover:bg-surface md:inline-flex"
              >
                <Phone size={15} className="text-gold-ui" /> {settings.phone}
              </a>
            )}

            <Link to="/checkout" className="btn-gold hidden !min-h-11 !px-5 text-sm sm:inline-flex">
              {t("nav.order")}
            </Link>

            <button
              onClick={() => setOpen(true)}
              aria-label={t("nav.openMenu")}
              className="grid h-11 w-11 place-items-center rounded-full border border-fg/12 lg:hidden"
            >
              <Menu size={20} />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-[86%] max-w-sm flex-col bg-bg px-6 py-6"
            >
              <div className="mb-10 flex items-center justify-between">
                <span className="font-display text-lg font-semibold">{t("nav.menu")}</span>
                <div className="flex items-center gap-2">
                <LanguageToggle compact />
                <ThemeToggle />
                <button
                  onClick={() => setOpen(false)}
                  aria-label={t("nav.closeMenu")}
                  className="grid h-11 w-11 place-items-center rounded-full border border-fg/12"
                >
                  <X size={20} />
                </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                {links.map((l, i) => (
                  <motion.a
                    key={l.href}
                    href={l.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.06, duration: 0.4 }}
                    onClick={() => setOpen(false)}
                    className="border-b border-fg/8 py-4 font-display text-2xl"
                  >
                    {l.label}
                  </motion.a>
                ))}
                <Link to="/track" className="border-b border-fg/8 py-4 font-display text-2xl">
                  {t("nav.track")}
                </Link>
              </div>

              <div className="mt-auto flex flex-col gap-3 pt-8">
                <Link to="/checkout" className="btn-gold w-full">{t("nav.order")}</Link>
                {settings?.phone && (
                  <a href={`tel:${settings.phone}`} className="btn-outline w-full">
                    <Phone size={17} /> {settings.phone}
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
