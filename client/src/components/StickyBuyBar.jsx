import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";
import { inr } from "../lib/api";

/**
 * Mobile par neeche chipka hua Buy bar.
 * Single-product site par conversion badhane ka sabse asardaar element.
 */
export default function StickyBuyBar() {
  const { product } = useSite();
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
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-fg-muted">{product.name}</p>
              <p className="flex items-baseline gap-2">
                <span className="font-display text-xl font-semibold">{inr(product.price)}</span>
                {product.mrp > product.price && (
                  <span className="text-xs text-fg-muted/60 line-through">{inr(product.mrp)}</span>
                )}
              </p>
            </div>
            <Link to="/checkout" className="btn-gold !min-h-12 shrink-0 !px-6 text-sm">
              {t("nav.order")} <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
