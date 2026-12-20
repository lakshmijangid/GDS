import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ArrowLeft } from "lucide-react";
import { useLang } from "../context/LanguageContext";

export default function NotFound() {
  const { t } = useLang();
  return (
    <div className="grid min-h-screen place-items-center px-5">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="text-center"
      >
        <p className="font-display text-7xl font-semibold text-gold-ui/30">404</p>
        <h1 className="mt-4 text-3xl">{t("notFound.title")}</h1>
        <p className="mx-auto mt-3 max-w-sm text-fg-muted">
          {t("notFound.text")}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="btn-primary"><Home size={17} /> {t("notFound.home")}</Link>
          <button onClick={() => window.history.back()} className="btn-outline">
            <ArrowLeft size={17} /> {t("common.back")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
