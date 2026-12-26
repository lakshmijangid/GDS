import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Phone } from "lucide-react";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";
import { inr } from "../lib/api";

/**
 * Mobile par neeche chipka hua Buy bar.
 * Single-product site par conversion badhane ka sabse asardaar element.
 */
export default function StickyBuyBar() {
  const { product, settings } = useSite();
  const { t } = useLang();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 650);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!product) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          exit={{ y: 100 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-fg/8 bg-bg/90 px-4 py-3 backdrop-blur-xl sm:hidden"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <div className="flex items-center gap-2.5">
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-2">
                <span className="font-display text-xl font-semibold leading-none">
                  {inr(product.price)}
                </span>
                {product.mrp > product.price && (
                  <span className="text-xs text-fg-muted/60 line-through">{inr(product.mrp)}</span>
                )}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-fg-muted">{t("hero.allIndiaShort")}</p>
            </div>

            {/* Phone par order karna is audience ka sabse bada channel hai —
                isliye call ko bhi yahin jagah di hai */}
            {settings?.phone && (
              <a
                href={`tel:${settings.phone}`}
                aria-label={t("common.callUs")}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-fg/15 bg-elevated text-fg transition-colors active:bg-surface"
              >
                <Phone size={19} className="text-gold-ui" />
              </a>
            )}

            <Link to="/checkout" className="btn-gold !min-h-12 shrink-0 !px-5 text-sm">
              {t("nav.order")} <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
