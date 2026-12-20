import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { api } from "../lib/api";
import { useLang } from "../context/LanguageContext";

/**
 * "Mere yahan delivery hoti hai kya?" — ye doubt order se pehle
 * sabse zyada rokta hai. Isliye inline check.
 */
export default function PincodeCheck({ compact = false }) {
  const { t } = useLang();
  const [pincode, setPincode] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const check = async (e) => {
    e.preventDefault();
    if (pincode.length !== 6) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await api.checkPincode(pincode);
      setResult(res);
    } catch (err) {
      setResult({ serviceable: false, message: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={compact ? "" : "card p-6"}>
      {!compact && (
        <div className="mb-4 flex items-center gap-2.5">
          <MapPin size={18} className="text-gold-ui" />
          <h3 className="text-lg">{t("pincode.title")}</h3>
        </div>
      )}

      <form onSubmit={check} className="flex gap-2.5">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
            setResult(null);
          }}
          placeholder={t("pincode.placeholder")}
          aria-label={t("pincode.label")}
          className="field flex-1"
        />
        <button type="submit" disabled={pincode.length !== 6 || busy} className="btn-outline !px-5">
          {busy ? <Loader2 size={17} className="animate-spin" /> : t("pincode.check")}
        </button>
      </form>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p
              className={`mt-3 flex items-start gap-2 text-sm ${
                result.serviceable ? "text-success" : "text-danger"
              }`}
            >
              {result.serviceable ? (
                <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              ) : (
                <XCircle size={16} className="mt-0.5 shrink-0" />
              )}
              {result.message}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
