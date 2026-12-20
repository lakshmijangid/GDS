import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Phone, ArrowUp } from "lucide-react";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";

/**
 * WhatsApp + Call floating buttons.
 * Is audience ke liye phone par order karna sabse bada channel hai —
 * isliye ye hamesha reach mein rehte hain.
 */
export default function FloatingActions() {
  const { settings, product } = useSite();
  const { t, lang } = useLang();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const waText = encodeURIComponent(
    lang === "hi"
      ? `नमस्ते! मुझे ${product?.name || "Gajju Digital Stick"} के बारे में जानकारी चाहिए।`
      : `Hello! I would like to know more about the ${product?.name || "Gajju Digital Stick"}.`
  );

  return (
    <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-8 sm:right-6">
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label={t("common.back")}
            className="grid h-11 w-11 place-items-center rounded-full border border-fg/10 bg-elevated/80 text-fg-muted shadow-sm backdrop-blur-md transition-colors hover:text-fg"
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      {settings?.phone && (
        <motion.a
          href={`tel:${settings.phone}`}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1, type: "spring", stiffness: 260, damping: 20 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.96 }}
          aria-label={t("common.callUs")}
          className="group grid h-13 w-13 place-items-center rounded-full bg-ink text-on-ink shadow-lg sm:hidden"
          style={{ height: "3.25rem", width: "3.25rem" }}
        >
          <Phone size={21} />
        </motion.a>
      )}

      {settings?.whatsapp && (
        <motion.a
          href={`https://wa.me/91${settings.whatsapp}?text=${waText}`}
          target="_blank"
          rel="noreferrer"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.15, type: "spring", stiffness: 260, damping: 20 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.96 }}
          aria-label={t("common.whatsapp")}
          className="group flex items-center gap-0 overflow-hidden rounded-full bg-whatsapp text-white shadow-lg transition-all duration-400 hover:gap-2 hover:pr-5"
          style={{ height: "3.25rem", minWidth: "3.25rem" }}
        >
          <span className="grid h-13 w-13 shrink-0 place-items-center" style={{ height: "3.25rem", width: "3.25rem" }}>
            <MessageCircle size={22} />
          </span>
          <span className="max-w-0 whitespace-nowrap text-sm font-medium opacity-0 transition-all duration-400 group-hover:max-w-[8rem] group-hover:opacity-100">
            {t("common.whatsapp")}
          </span>
        </motion.a>
      )}
    </div>
  );
}
