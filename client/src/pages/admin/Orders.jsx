import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Download, ShoppingBag, ChevronLeft, ChevronRight, X,
  Phone, MapPin, MessageCircle, Loader2, Save, Copy,
} from "lucide-react";
import { api, inr, dateIN } from "../../lib/api";
import { PageHead, Panel, Spinner, Empty, StatusBadge, ORDER_STATUS_KEYS, useStatusLabels } from "../../components/admin/ui";
import { useToast } from "../../components/Toast";
import { useLang } from "../../context/LanguageContext";

const FILTERS = ["", ...ORDER_STATUS_KEYS];

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const { t } = useLang();
  const statusLabels = useStatusLabels();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const status = params.get("status") || "";
  const q = params.get("q") || "";
  const page = Number(params.get("page")) || 1;
  const [search, setSearch] = useState(q);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.orders({ status, q, page, limit: 20 });
      setData(res);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [status, q, page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    if (k !== "page") next.delete("page");
    setParams(next);
  };

  const exportCsv = async () => {
    setDownloading(true);
    try {
      const res = await api.exportOrders();
      if (!res.ok) throw new Error(t("common.somethingWrong"));
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gds-orders-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(t("admin.orders.exported"));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <PageHead
        title={t("admin.orders.title")}
        subtitle={data ? t("admin.orders.found", { n: data.total }) : " "}
        action={
          <button onClick={exportCsv} disabled={downloading} className="btn-outline !min-h-11 text-sm">
            {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {t("admin.orders.exportCsv")}
          </button>
        }
      />

      {/* Filters */}
      <div className="mb-5 space-y-3">
        <form
          onSubmit={(e) => { e.preventDefault(); setParam("q", search); }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-fg-muted/50" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("admin.orders.searchPlaceholder")}
              className="field !pl-11"
            />
          </div>
          <button type="submit" className="btn-primary !min-h-13 !px-5 text-sm">{t("common.search")}</button>
        </form>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {FILTERS.map((f) => (
            <button
              key={f || "all"}
              onClick={() => setParam("status", f)}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-all ${
                status === f
                  ? "border-fg bg-ink text-on-ink"
                  : "border-fg/12 bg-elevated text-fg-muted hover:border-fg/30"
              }`}
            >
              {f ? statusLabels[f] : t("common.all")}
            </button>
          ))}
        </div>
      </div>

      <Panel>
        {loading ? (
          <Spinner />
        ) : !data?.orders.length ? (
          <Empty icon={ShoppingBag} title={t("admin.orders.none")} text={t("admin.orders.noneText")} />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead className="border-b border-fg/8 text-left text-xs uppercase tracking-wider text-fg-muted/70">
                  <tr>
                    <th className="px-5 py-3 font-medium">{t("admin.orders.colOrder")}</th>
                    <th className="px-5 py-3 font-medium">{t("admin.orders.colCustomer")}</th>
                    <th className="px-5 py-3 font-medium">{t("admin.orders.colPlace")}</th>
                    <th className="px-5 py-3 text-right font-medium">{t("admin.orders.colAmount")}</th>
                    <th className="px-5 py-3 font-medium">{t("admin.orders.colStatus")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-fg/6">
                  {data.orders.map((o) => (
                    <tr key={o._id} onClick={() => setSelected(o)}
                        className="cursor-pointer transition-colors hover:bg-surface/50">
                      <td className="px-5 py-4">
                        <p className="font-mono font-medium">{o.orderNumber}</p>
                        <p className="text-xs text-fg-muted/70">{dateIN(o.createdAt)}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium">{o.customer.name}</p>
                        <p className="text-xs text-fg-muted">{o.customer.phone}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p>{o.address.city}</p>
                        <p className="text-xs text-fg-muted/70">{o.address.pincode}</p>
                      </td>
                      <td className="px-5 py-4 text-right font-semibold tabular-nums">{inr(o.total)}</td>
                      <td className="px-5 py-4"><StatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-fg/6 md:hidden">
              {data.orders.map((o) => (
                <button key={o._id} onClick={() => setSelected(o)}
                        className="w-full px-4 py-4 text-left transition-colors active:bg-surface">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-medium">{o.orderNumber}</p>
                      <p className="truncate text-sm">{o.customer.name}</p>
                      <p className="text-xs text-fg-muted">{o.customer.phone} · {o.address.city}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-semibold tabular-nums">{inr(o.total)}</p>
                      <div className="mt-1.5"><StatusBadge status={o.status} /></div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {data.pages > 1 && (
              <div className="flex items-center justify-between border-t border-fg/8 px-5 py-3.5 text-sm">
                <button disabled={page <= 1} onClick={() => setParam("page", String(page - 1))}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 transition-colors hover:bg-surface disabled:opacity-35">
                  <ChevronLeft size={16} /> {t("admin.orders.prev")}
                </button>
                <span className="text-fg-muted">{t("admin.orders.page", { page, pages: data.pages })}</span>
                <button disabled={page >= data.pages} onClick={() => setParam("page", String(page + 1))}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 transition-colors hover:bg-surface disabled:opacity-35">
                  {t("admin.orders.next")} <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </Panel>

      <AnimatePresence>
        {selected && (
          <OrderDrawer
            order={selected}
            onClose={() => setSelected(null)}
            onSaved={() => { setSelected(null); load(); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------ DRAWER ------------------------------ */

function OrderDrawer({ order, onClose, onSaved }) {
  const toast = useToast();
  const { t } = useLang();
  const statusLabels = useStatusLabels();
  const [form, setForm] = useState({
    status: order.status,
    courier: order.courier || "",
    trackingId: order.trackingId || "",
    adminNote: order.adminNote || "",
    note: "",
  });
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    setBusy(true);
    try {
      await api.updateOrder(order._id, form);
      toast.success(t("admin.orders.updated"));
      onSaved();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const fullAddress = `${order.customer.name}, ${order.address.line1}${
    order.address.landmark ? `, ${order.address.landmark}` : ""
  }, ${order.address.city}, ${order.address.state} - ${order.address.pincode}. Ph: ${order.customer.phone}`;

  const copyAddress = () => {
    navigator.clipboard?.writeText(fullAddress);
    toast.success(t("admin.orders.addressCopied"));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-sm"
    >
      <motion.div
        initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-bg"
      >
        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-fg/8 bg-bg/95 px-5 py-4 backdrop-blur-xl">
          <div>
            <p className="font-mono font-semibold">{order.orderNumber}</p>
            <p className="text-xs text-fg-muted">{dateIN(order.createdAt)}</p>
          </div>
          <button onClick={onClose} aria-label={t("common.close")}
                  className="grid h-10 w-10 place-items-center rounded-full border border-fg/12">
            <X size={18} />
          </button>
        </header>

        <div className="space-y-5 p-5">
          {/* Customer */}
          <section className="rounded-2xl border border-fg/8 bg-elevated p-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted/70">{t("admin.orders.customer")}</h3>
            <p className="font-display text-lg font-semibold">{order.customer.name}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`tel:${order.customer.phone}`} className="btn-outline !min-h-10 !px-4 text-sm">
                <Phone size={15} /> {order.customer.phone}
              </a>
              <a href={`https://wa.me/91${order.customer.phone}`} target="_blank" rel="noreferrer"
                 className="btn-outline !min-h-10 !px-4 text-sm">
                <MessageCircle size={15} className="text-whatsapp" /> WhatsApp
              </a>
            </div>
            {order.customer.altPhone && (
              <p className="mt-2.5 text-sm text-fg-muted">{t("admin.orders.alt")}: {order.customer.altPhone}</p>
            )}
            {order.customer.email && (
              <p className="text-sm text-fg-muted">{order.customer.email}</p>
            )}
          </section>

          {/* Address */}
          <section className="rounded-2xl border border-fg/8 bg-elevated p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted/70">
                <MapPin size={13} className="mr-1.5 inline text-gold-ui" /> {t("admin.orders.address")}
              </h3>
              <button onClick={copyAddress} className="flex items-center gap-1.5 text-xs text-gold-deep hover:underline">
                <Copy size={13} /> {t("common.copy")}
              </button>
            </div>
            <p className="text-sm leading-relaxed">
              {order.address.line1}
              {order.address.landmark && <><br />{order.address.landmark}</>}
              <br />{order.address.city}, {order.address.state}
              <br /><strong>{order.address.pincode}</strong>
            </p>
          </section>

          {/* Items */}
          <section className="rounded-2xl border border-fg/8 bg-elevated p-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted/70">{t("admin.orders.order")}</h3>
            {order.items.map((it, i) => (
              <div key={i} className="flex justify-between gap-3 text-sm">
                <span>
                  {it.name}
                  {it.variantLabel && <span className="text-fg-muted"> · {it.variantLabel}</span>}
                  <span className="text-fg-muted"> × {it.qty}</span>
                </span>
                <span className="tabular-nums">{inr(it.price * it.qty)}</span>
              </div>
            ))}
            <div className="mt-3 space-y-1.5 border-t border-fg/8 pt-3 text-sm">
              <div className="flex justify-between"><span className="text-fg-muted">{t("checkout.subtotal")}</span><span className="tabular-nums">{inr(order.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-fg-muted">{t("checkout.delivery")}</span><span className="tabular-nums">{order.shipping === 0 ? t("common.free") : inr(order.shipping)}</span></div>
              <div className="flex justify-between font-semibold"><span>{t("admin.orders.total")}</span><span className="tabular-nums">{inr(order.total)}</span></div>
            </div>
            {order.customerNote && (
              <p className="mt-3 rounded-xl bg-surface px-4 py-3 text-sm">
                <span className="text-fg-muted">{t("admin.orders.customerMessage")}</span> {order.customerNote}
              </p>
            )}
          </section>

          {/* Update */}
          <section className="rounded-2xl border border-fg/8 bg-elevated p-5">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-fg-muted/70">{t("admin.orders.update")}</h3>

            <label className="label" htmlFor="od-status">{t("admin.orders.status")}</label>
            <select id="od-status" className="field" value={form.status} onChange={set("status")}>
              {Object.entries(statusLabels).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="od-courier">{t("admin.orders.courier")}</label>
                <input id="od-courier" className="field" value={form.courier} onChange={set("courier")}
                       placeholder={t("admin.orders.courierPlaceholder")} />
              </div>
              <div>
                <label className="label" htmlFor="od-track">{t("admin.orders.trackingId")}</label>
                <input id="od-track" className="field font-mono" value={form.trackingId} onChange={set("trackingId")} />
              </div>
            </div>

            <div className="mt-4">
              <label className="label" htmlFor="od-note">{t("admin.orders.statusNote")}</label>
              <input id="od-note" className="field" value={form.note} onChange={set("note")}
                     placeholder={t("admin.orders.statusNotePlaceholder")} />
            </div>

            <div className="mt-4">
              <label className="label" htmlFor="od-admin">{t("admin.orders.internalNote")}</label>
              <textarea id="od-admin" className="field min-h-20 resize-y" value={form.adminNote} onChange={set("adminNote")} />
            </div>

            <button onClick={save} disabled={busy} className="btn-primary mt-5 w-full">
              {busy ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
              {busy ? t("common.saving") : t("common.save")}
            </button>
          </section>

          {/* History */}
          {order.statusHistory?.length > 0 && (
            <section className="rounded-2xl border border-fg/8 bg-elevated p-5">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-muted/70">{t("admin.orders.history")}</h3>
              <ol className="space-y-2.5 text-sm">
                {[...order.statusHistory].reverse().map((h, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-ui" />
                    <span>
                      <strong>{statusLabels[h.status] || h.status}</strong>
                      <span className="text-fg-muted"> — {dateIN(h.at)}</span>
                      {h.note && <span className="block text-fg-muted">{h.note}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
