import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useLang } from "../context/LanguageContext";

/**
 * Light / Dark toggle.
 * `tone="dark"` dark surfaces (admin sidebar, login) par use karein.
 */
export default function ThemeToggle({ tone = "light", className = "" }) {
  const { isDark, toggle } = useTheme();
  const { t } = useLang();
  const reduce = useReducedMotion();

  const base =
    tone === "dark"
      ? "border-on-ink/15 text-on-ink/70 hover:border-gold hover:text-gold-ui"
      : "border-fg/12 text-fg-muted hover:border-gold hover:text-gold-deep";

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? t("theme.toLight") : t("theme.toDark")}
      title={isDark ? t("theme.light") : t("theme.dark")}
      className={`relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border transition-colors duration-300 ${base} ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? "moon" : "sun"}
          initial={reduce ? false : { y: 16, opacity: 0, rotate: -40 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={reduce ? { opacity: 0 } : { y: -16, opacity: 0, rotate: 40 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="grid place-items-center"
        >
          {isDark ? <Moon size={18} strokeWidth={1.8} /> : <Sun size={18} strokeWidth={1.8} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
