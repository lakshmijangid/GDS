import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Search, Loader2, Package, CheckCircle2,
  Truck, PackageCheck, XCircle, Clock, PenLine,
} from "lucide-react";
import { api, inr, dateIN } from "../lib/api";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";
import WriteReview from "../components/WriteReview";

const FLOW = [
  { key: "placed", tKey: "track.s1", icon: Clock },
  { key: "confirmed", tKey: "track.s2", icon: CheckCircle2 },
  { key: "packed", tKey: "track.s3", icon: Package },
  { key: "shipped", tKey: "track.s4", icon: Truck },
  { key: "delivered", tKey: "track.s5", icon: PackageCheck },
];

export default function TrackOrder() {
  const { settings } = useSite();
  const { t } = useLang();
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [writing, setWriting] = useState(false);

  const search = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setOrder(null);
    try {
      const res = await api.trackOrder(orderNumber.trim(), phone.trim());
      setOrder(res.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const currentIndex = order ? FLOW.findIndex((s) => s.key === order.status) : -1;
  const cancelled = order?.status === "cancelled";

  return (
    <div className="min-h-screen bg-surface pt-24 pb-24">
      <div className="container-x max-w-2xl px-5 sm:px-8">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg">
          <ArrowLeft size={16} /> {t("common.back")}
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="text-3xl sm:text-4xl">{t("track.title")}</h1>
          <p className="mt-2 text-fg-muted">
            {t("track.subtitle")}
          </p>
        </motion.div>

        <form onSubmit={search} className="card mt-8 p-6 sm:p-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="tk-order">{t("track.orderNumber")}</label>
              <input id="tk-order" className="field font-mono" placeholder="GDS-251217-001"
                     value={orderNumber} onChange={(e) => setOrderNumber(e.target.value.toUpperCase())} required />
            </div>
            <div>
              <label className="label" htmlFor="tk-phone">{t("track.phone")}</label>
              <input id="tk-phone" type="tel" inputMode="numeric" maxLength={10} placeholder={t("bulk.phonePlaceholder")}
                     className="field" value={phone}
                     onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} required />
            </div>
          </div>

          <button type="submit" disabled={busy} className="btn-primary mt-5 w-full">
            {busy ? <Loader2 size={17} className="animate-spin" /> : <Search size={17} />}
            {busy ? t("track.finding") : t("track.find")}
          </button>
        </form>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div key="err"
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-5 flex items-start gap-3 rounded-2xl border border-danger/25 bg-danger/6 p-5 text-sm text-danger"
            >
              <XCircle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p>{error}</p>
                {settings?.phone && (
                  <p className="mt-2 text-fg-muted">
                    {t("track.needHelp")}{" "}
                    <a href={`tel:${settings.phone}`} className="font-medium underline underline-offset-4">
                      {t("track.callUs", { phone: settings.phone })}
                    </a>
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {order && (
            <motion.div key="ord"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="card mt-6 p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-fg/8 pb-5">
                <div>
                  <p className="text-xs uppercase tracking-wider text-fg-muted/70">{t("track.orderNumber")}</p>
                  <p className="font-display text-xl font-semibold">{order.orderNumber}</p>
                  <p className="mt-1 text-sm text-fg-muted">{dateIN(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wider text-fg-muted/70">{t("track.amount")}</p>
                  <p className="font-display text-xl font-semibold tabular-nums">{inr(order.total)}</p>
                </div>
              </div>

              {cancelled ? (
                <div className="mt-6 flex items-center gap-3 rounded-2xl bg-danger/8 p-5 text-danger">
                  <XCircle size={20} />
                  <p className="font-medium">{t("track.cancelled")}</p>
                </div>
              ) : (
                <ol className="mt-7 space-y-0">
                  {FLOW.map((s, i) => {
                    const done = i <= currentIndex;
                    const active = i === currentIndex;
                    const hist = order.statusHistory?.find((h) => h.status === s.key);
                    const Icon = s.icon;
                    return (
                      <li key={s.key} className="relative flex gap-4 pb-7 last:pb-0">
                        {i < FLOW.length - 1 && (
                          <span className={`absolute left-[1.1875rem] top-10 h-[calc(100%-1.5rem)] w-0.5 ${
                            i < currentIndex ? "bg-gold" : "bg-ink/10"
                          }`} />
                        )}
                        <motion.span
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.1 + i * 0.08, type: "spring", stiffness: 240, damping: 18 }}
                          className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 ${
                            done ? "border-gold bg-gold text-navy-950"
                                 : "border-fg/12 bg-elevated text-fg-muted/40"
                          }`}
                        >
                          <Icon size={17} strokeWidth={2} />
                        </motion.span>
                        <div className="pt-2">
                          <p className={`font-medium ${active ? "text-gold-deep" : done ? "" : "text-fg-muted/50"}`}>
                            {t(s.tKey)}
                            {active && <span className="ml-2 text-xs font-normal">{t("track.hereNow")}</span>}
                          </p>
                          {hist && <p className="mt-0.5 text-xs text-fg-muted/70">{dateIN(hist.at)}</p>}
                          {hist?.note && <p className="mt-1 text-sm text-fg-muted">{hist.note}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {(order.courier || order.trackingId) && (
                <div className="mt-6 rounded-2xl bg-surface p-5 text-sm">
                  {order.courier && (
                    <p><span className="text-fg-muted">{t("track.courier")}:</span> <strong>{order.courier}</strong></p>
                  )}
                  {order.trackingId && (
                    <p className="mt-1">
                      <span className="text-fg-muted">{t("track.trackingId")}:</span>{" "}
                      <strong className="font-mono">{order.trackingId}</strong>
                    </p>
                  )}
                </div>
              )}

              {order.status === "delivered" && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-6 flex flex-col gap-3 rounded-2xl bg-gold/8 p-5 ring-1 ring-gold/20 sm:flex-row sm:items-center"
                >
                  <p className="flex-1 text-sm text-fg-muted">{t("track.reviewPrompt")}</p>
                  <button onClick={() => setWriting(true)} className="btn-gold !min-h-11 shrink-0 text-sm">
                    <PenLine size={16} /> {t("track.writeReview")}
                  </button>
                </motion.div>
              )}

              <div className="mt-6 border-t border-fg/8 pt-5">
                {order.items?.map((it, i) => (
                  <p key={i} className="text-sm">
                    <strong>{it.name}</strong>
                    {it.variantLabel && <span className="text-fg-muted"> · {it.variantLabel}</span>}
                    <span className="text-fg-muted"> × {it.qty}</span>
                  </p>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <WriteReview
        open={writing}
        onClose={() => setWriting(false)}
        prefill={{ orderNumber: order?.orderNumber || orderNumber.trim(), phone: phone.trim() }}
      />
    </div>
  );
}
