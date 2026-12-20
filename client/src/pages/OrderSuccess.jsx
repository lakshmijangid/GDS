import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Phone, MessageCircle, PackageSearch, Copy } from "lucide-react";
import { useSite } from "../context/SiteContext";
import { inr } from "../lib/api";
import { useToast } from "../components/Toast";
import { useLang } from "../context/LanguageContext";

export default function OrderSuccess() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { settings } = useSite();
  const toast = useToast();
  const { t } = useLang();
  const order = state?.order;

  useEffect(() => {
    if (!order) navigate("/", { replace: true });
  }, [order, navigate]);

  if (!order) return null;

  const copy = () => {
    navigator.clipboard?.writeText(order.orderNumber);
    toast.success(t("common.copied"));
  };

  const ease = [0.16, 1, 0.3, 1];

  return (
    <div className="grid min-h-screen place-items-center px-5 py-28">
      <div className="w-full max-w-lg text-center">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.1 }}
          className="mx-auto mb-7 grid h-20 w-20 place-items-center rounded-full bg-success text-white"
        >
          <CheckCircle2 size={38} strokeWidth={2} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease }}
          className="text-3xl sm:text-4xl"
        >
          {t("success.thanks", { name: order.customerName?.split(" ")[0] })}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35, ease }}
          className="mx-auto mt-4 max-w-md leading-relaxed text-fg-muted"
        >
          {t("success.body")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45, ease }}
          className="card mt-8 p-6 text-left"
        >
          <div className="flex items-center justify-between gap-4 border-b border-fg/8 pb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-fg-muted/70">{t("success.orderNumber")}</p>
              <p className="font-display text-xl font-semibold">{order.orderNumber}</p>
            </div>
            <button onClick={copy} aria-label={t("success.copyAria")}
                    className="grid h-10 w-10 place-items-center rounded-full border border-fg/12 transition-colors hover:bg-surface">
              <Copy size={16} />
            </button>
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-fg-muted">{t("success.toPay")}</dt>
              <dd className="font-semibold tabular-nums">{inr(order.total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-muted">{t("success.phone")}</dt>
              <dd>{order.phone}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-muted">{t("success.delivery")}</dt>
              <dd>{order.city}</dd>
            </div>
          </dl>

          <p className="mt-5 rounded-xl bg-surface px-4 py-3 text-xs leading-relaxed text-fg-muted">
            {t("success.keepSafe")}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center"
        >
          <Link to="/track" className="btn-primary">
            <PackageSearch size={17} /> {t("success.trackOrder")}
          </Link>
          {settings?.whatsapp && (
            <a
              href={`https://wa.me/91${settings.whatsapp}?text=${encodeURIComponent(
                t("success.waText", { order: order.orderNumber })
              )}`}
              target="_blank" rel="noreferrer" className="btn-outline"
            >
              <MessageCircle size={17} className="text-whatsapp" /> {t("common.whatsapp")}
            </a>
          )}
        </motion.div>

        {settings?.phone && (
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.75 }}
            className="mt-6 text-sm text-fg-muted"
          >
            {t("success.anyQuestion")}{" "}
            <a href={`tel:${settings.phone}`} className="inline-flex items-center gap-1.5 font-medium text-gold-deep underline underline-offset-4">
              <Phone size={13} /> {settings.phone}
            </a>
          </motion.p>
        )}

        <Link to="/" className="mt-8 inline-block text-sm text-fg-muted underline underline-offset-4 hover:text-fg">
          {t("success.backHome")}
        </Link>
      </div>
    </div>
  );
}
