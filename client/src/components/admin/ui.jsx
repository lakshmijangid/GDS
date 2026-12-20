import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useLang } from "../../context/LanguageContext";

export function PageHead({ title, subtitle, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-fg-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({ children, className = "", title, action }) {
  return (
    <section className={`rounded-2xl border border-fg/8 bg-elevated ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-4 border-b border-fg/8 px-5 py-4">
          {title && <h2 className="font-display text-lg font-semibold">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Spinner({ label }) {
  const { t } = useLang();
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-fg-muted">
      <Loader2 size={18} className="animate-spin text-gold-ui" /> {label || t("common.loading")}
    </div>
  );
}

export function Empty({ icon: Icon, title, text }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      {Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-surface text-fg-muted/50">
          <Icon size={22} strokeWidth={1.6} />
        </span>
      )}
      <p className="font-medium">{title}</p>
      {text && <p className="max-w-sm text-sm text-fg-muted">{text}</p>}
    </div>
  );
}

const statusStyles = {
  placed: "bg-status-placed/15 text-status-placed",
  confirmed: "bg-status-confirmed/15 text-status-confirmed",
  packed: "bg-status-packed/15 text-status-packed",
  shipped: "bg-status-shipped/15 text-status-shipped",
  delivered: "bg-success/15 text-success",
  cancelled: "bg-danger/15 text-danger",
};

export const ORDER_STATUS_KEYS = [
  "placed", "confirmed", "packed", "shipped", "delivered", "cancelled",
];

/** Order status ke labels, current bhasha mein. */
export function useStatusLabels() {
  const { t } = useLang();
  return Object.fromEntries(ORDER_STATUS_KEYS.map((k) => [k, t(`status.${k}`)]));
}

export function StatusBadge({ status }) {
  const labels = useStatusLabels();
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status] || "bg-ink/8 text-fg-muted"}`}>
      {labels[status] || status}
    </span>
  );
}

export function StatCard({ label, value, sub, icon: Icon, accent = false, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-2xl border p-5 ${
        accent ? "border-transparent bg-ink text-on-ink" : "border-fg/8 bg-elevated"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={`text-xs uppercase tracking-wider ${accent ? "text-on-ink/50" : "text-fg-muted/70"}`}>
          {label}
        </p>
        {Icon && <Icon size={17} className={accent ? "text-gold-light" : "text-gold-ui"} strokeWidth={1.7} />}
      </div>
      <p className="mt-2.5 font-display text-2xl font-semibold tabular-nums sm:text-3xl">{value}</p>
      {sub && <p className={`mt-1 text-xs ${accent ? "text-on-ink/40" : "text-fg-muted/70"}`}>{sub}</p>}
    </motion.div>
  );
}
