import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Languages } from "lucide-react";
import { useLang } from "../context/LanguageContext";

/**
 * English <-> हिंदी toggle.
 * `tone="dark"` dark surfaces (admin sidebar, login) ke liye.
 */
export default function LanguageToggle({ tone = "light", compact = false, className = "" }) {
  const { lang, toggle, t } = useLang();
  const reduce = useReducedMotion();

  const base =
    tone === "dark"
      ? "border-on-ink/15 text-on-ink/70 hover:border-gold hover:text-gold"
      : "border-fg/12 text-fg-muted hover:border-gold hover:text-gold-deep";

  if (compact) {
    return (
      <button
        onClick={toggle}
        aria-label={t("lang.label")}
        title={t("lang.switchTo")}
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${base} ${className}`}
      >
        <span className="font-display text-[13px] font-semibold leading-none">
          {lang === "en" ? "हिं" : "EN"}
        </span>
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      aria-label={t("lang.label")}
      title={t("lang.switchTo")}
      className={`group inline-flex h-11 items-center gap-2 rounded-full border px-3.5 transition-colors duration-300 ${base} ${className}`}
    >
      <Languages size={16} strokeWidth={1.8} className="shrink-0" />
      <span className="relative block h-5 w-[3.2rem] overflow-hidden text-left">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={lang}
            initial={reduce ? false : { y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: -14, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 text-[13px] font-medium leading-5"
          >
            {lang === "en" ? "हिंदी" : "English"}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
