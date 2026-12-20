import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from "framer-motion";
import {
  X, Phone, PackageSearch, Sparkles, Route, MessageSquareHeart,
  HelpCircle, ChevronRight, ShieldCheck, Truck, ArrowRight,
} from "lucide-react";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";
import ThemeToggle from "./ThemeToggle";
import { LogoLink } from "./Logo";
import LanguageToggle from "./LanguageToggle";

/** Section links — har ek ka apna icon aur scroll-spy id. */
const linkDefs = [
  { key: "nav.features", href: "/#features", id: "features", Icon: Sparkles },
  { key: "nav.how", href: "/#how", id: "how", Icon: Route },
  { key: "nav.reviews", href: "/#reviews", id: "reviews", Icon: MessageSquareHeart },
  { key: "nav.faq", href: "/#faq", id: "faq", Icon: HelpCircle },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const { settings } = useSite();
  const { t, lang } = useLang();
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const links = linkDefs.map((l) => ({ ...l, label: t(l.key) }));

  // Page ke top par thin gold progress line
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.25 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Scroll spy — kaunsa section screen par hai
  useEffect(() => {
    if (pathname !== "/") { setActive(""); return; }
    const els = linkDefs
      .map((l) => document.getElementById(l.id))
      .filter(Boolean);
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (seen[0]) setActive(seen[0].target.id);
        else if (window.scrollY < 120) setActive("");
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.2, 0.5, 1] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  const drawerLinks = [
    ...links,
    { key: "nav.track", href: "/track", id: "track", Icon: PackageSearch, route: true, label: t("nav.track") },
  ];

  return (
    <>
      {/* Reading progress */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[55] h-[3px] origin-left bg-gradient-to-r from-gold-deep via-gold to-gold-light"
      />

      <motion.header
        initial={reduce ? false : { y: -72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-x-0 top-0 z-50 pt-2.5 sm:pt-4"
      >
        <div
          className="mx-auto w-full max-w-6xl
                     pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]
                     sm:pl-[max(1.25rem,env(safe-area-inset-left))] sm:pr-[max(1.25rem,env(safe-area-inset-right))]"
        >
          <nav
            className={`flex items-center justify-between gap-2 rounded-full border px-2 py-2
                        transition-[background-color,border-color,box-shadow] duration-500 sm:gap-3 sm:px-2.5
                        ${scrolled ? "navbar-pill" : "border-transparent"}`}
          >
            <LogoLink variant="nav" className="h-7 sm:h-8" wrapperClassName="ml-1 sm:ml-1.5" />

            {/* Desktop section links */}
            <div className="hidden items-center gap-0.5 lg:flex">
              {links.map((l) => {
                const on = active === l.id;
                return (
                  <a
                    key={l.href}
                    href={l.href}
                    aria-current={on ? "true" : undefined}
                    className={`group relative flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[15px]
                                transition-colors duration-300 xl:px-3.5
                                ${on ? "text-fg" : "text-fg-muted hover:text-fg"}`}
                  >
                    {on && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 -z-10 rounded-full bg-gold/12 ring-1 ring-gold/25"
                      />
                    )}
                    <l.Icon
                      size={15}
                      strokeWidth={1.9}
                      className={`shrink-0 transition-colors duration-300
                                  ${on ? "text-gold-deep" : "text-fg-muted/60 group-hover:text-gold-ui"}`}
                    />
                    <span className="whitespace-nowrap">{l.label}</span>
                  </a>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Navbar max-w-6xl par capped hai, isliye yahan compact hi rakha hai —
                  poora "हिंदी / English" label drawer aur footer mein hai. */}
              <LanguageToggle compact />
              <ThemeToggle />

              <Link
                to="/track"
                title={t("nav.track")}
                aria-label={t("nav.track")}
                className="hidden h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm text-fg-muted
                           transition-colors duration-300 hover:bg-surface hover:text-fg lg:inline-flex"
              >
                <PackageSearch size={17} strokeWidth={1.9} />
                <span className="hidden whitespace-nowrap xl:inline">{t("nav.track")}</span>
              </Link>

              {settings?.phone && (
                <a
                  href={`tel:${settings.phone}`}
                  title={settings.phone}
                  aria-label={`${t("common.callUs")} — ${settings.phone}`}
                  className="hidden h-11 w-11 shrink-0 place-items-center rounded-full border border-fg/15
                             transition-all duration-300 hover:border-gold/50 hover:bg-surface lg:grid"
                >
                  <Phone size={17} strokeWidth={1.9} className="text-gold-ui" />
                </a>
              )}

              <Link
                to="/checkout"
                className="btn-gold group hidden !min-h-11 shrink-0 !px-4 text-sm sm:inline-flex xl:!px-5"
              >
                {t("nav.order")}
                <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>

              {/* Mobile menu — lines CSS se bani hain, koi glyph clip nahi hoga */}
              <button
                onClick={() => setOpen(true)}
                aria-label={t("nav.openMenu")}
                aria-expanded={open}
                className="group grid h-11 w-11 shrink-0 place-items-center rounded-full border border-fg/12
                           bg-surface/50 transition-colors duration-300 active:bg-surface lg:hidden"
              >
                <span className="flex flex-col items-end gap-[5px]">
                  <span className="block h-[2px] w-[18px] rounded-full bg-fg transition-all duration-300 group-active:w-[12px]" />
                  <span className="block h-[2px] w-[12px] rounded-full bg-gold-ui transition-all duration-300 group-active:w-[18px]" />
                  <span className="block h-[2px] w-[18px] rounded-full bg-fg transition-all duration-300 group-active:w-[12px]" />
                </span>
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] bg-ink/50 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={t("nav.menu")}
              className="ml-auto flex h-full w-[88%] max-w-sm flex-col overflow-y-auto rounded-l-[1.75rem]
                         border-l border-fg/10 bg-bg pl-5
                         pt-[max(1.25rem,env(safe-area-inset-top))]
                         pb-[max(1.25rem,env(safe-area-inset-bottom))]
                         pr-[max(1.25rem,env(safe-area-inset-right))]"
            >
              <div className="flex items-center justify-between gap-3">
                <LogoLink variant="nav" className="h-7" />
                <button
                  onClick={() => setOpen(false)}
                  aria-label={t("nav.closeMenu")}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-fg/12
                             text-fg-muted transition-colors active:bg-surface"
                >
                  <X size={20} strokeWidth={1.9} />
                </button>
              </div>

              <div className="mt-7 flex items-center gap-2">
                <LanguageToggle />
                <ThemeToggle />
              </div>

              {/* Devanagari mein wide tracking conjunct tod deti hai (मे न् यू) */}
              <p className={`mt-8 text-[11px] font-semibold uppercase text-fg-muted/70 ${
                lang === "hi" ? "" : "tracking-[0.18em]"
              }`}>
                {t("nav.menu")}
              </p>

              <div className="mt-2 flex flex-col">
                {drawerLinks.map((l, i) => {
                  const Row = l.route ? Link : "a";
                  const nav = l.route ? { to: l.href } : { href: l.href };
                  return (
                    <motion.div
                      key={l.href}
                      initial={reduce ? false : { opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + i * 0.055, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Row
                        {...nav}
                        onClick={() => setOpen(false)}
                        className="group flex items-center gap-3.5 border-b border-fg/8 py-3.5
                                   transition-colors active:bg-surface/60"
                      >
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold/10
                                         text-gold-deep ring-1 ring-gold/15 transition-colors group-active:bg-gold/20">
                          <l.Icon size={19} strokeWidth={1.9} />
                        </span>
                        <span className="font-display text-lg font-medium">{l.label}</span>
                        <ChevronRight size={18} className="ml-auto shrink-0 text-fg-muted/40" />
                      </Row>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-auto flex flex-col gap-2.5 pt-8">
                <Link to="/checkout" className="btn-gold w-full">
                  {t("nav.order")} <ArrowRight size={17} />
                </Link>
                {settings?.phone && (
                  <a href={`tel:${settings.phone}`} className="btn-outline w-full">
                    <Phone size={17} /> {settings.phone}
                  </a>
                )}

                <div className="mt-3 flex flex-col gap-2 rounded-2xl bg-surface px-4 py-3.5">
                  <p className="flex items-center gap-2 text-[13px] text-fg-muted">
                    <ShieldCheck size={16} className="shrink-0 text-gold-ui" /> {t("trust.cod")}
                  </p>
                  <p className="flex items-center gap-2 text-[13px] text-fg-muted">
                    <Truck size={16} className="shrink-0 text-gold-ui" /> {t("trust.freeDelivery")}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
