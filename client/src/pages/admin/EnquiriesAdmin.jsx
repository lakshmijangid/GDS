import { useEffect, useState, useCallback } from "react";
import { Phone, MessageCircle, Check, Trash2, MessageSquare, Building2 } from "lucide-react";
import { api, dateIN } from "../../lib/api";
import { PageHead, Panel, Spinner, Empty } from "../../components/admin/ui";
import { useToast } from "../../components/Toast";
import { useLang } from "../../context/LanguageContext";

export default function EnquiriesAdmin() {
  const toast = useToast();
  const { t } = useLang();
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState("new");

  const load = useCallback(async () => {
    try {
      const res = await api.adminEnquiries(filter);
      setItems(res.enquiries);
    } catch (e) {
      toast.error(e.message);
    }
  }, [filter]); // eslint-disable-line

  useEffect(() => { load(); }, [load]);

  const mark = async (id, handled) => {
    try {
      await api.updateEnquiry(id, handled);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async (id, name) => {
    if (!window.confirm(t("admin.enquiries.confirmDelete", { name }))) return;
    try {
      await api.deleteEnquiry(id);
      toast.success(t("admin.enquiries.deleted"));
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHead title={t("admin.enquiries.title")} subtitle={t("admin.enquiries.subtitle")} />

      <div className="mb-5 flex gap-2">
        {[
          { k: "new", l: t("admin.enquiries.filterNew") },
          { k: "", l: t("admin.enquiries.filterAll") },
        ].map((f) => (
          <button
            key={f.k || "all"}
            onClick={() => setFilter(f.k)}
            className={`rounded-full border px-4 py-2 text-sm transition-all ${
              filter === f.k ? "border-fg bg-ink text-on-ink" : "border-fg/12 bg-elevated text-fg-muted hover:border-fg/30"
            }`}
          >
            {f.l}
          </button>
        ))}
      </div>

      {!items ? (
        <Spinner />
      ) : !items.length ? (
        <Panel><Empty icon={MessageSquare} title={t("admin.enquiries.none")} text={t("admin.enquiries.noneText")} /></Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((e) => (
            <article key={e._id} className={`rounded-2xl border p-5 ${
              e.isHandled ? "border-fg/8 bg-elevated" : "border-gold/30 bg-gold/5"
            }`}>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 font-medium">
                    {e.type === "bulk" && <Building2 size={15} className="text-gold-ui" />}
                    {e.name}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {e.city && `${e.city} · `}{dateIN(e.createdAt)}
                  </p>
                </div>
                {e.type === "bulk" && (
                  <span className="shrink-0 rounded-full bg-ink/8 px-2.5 py-1 text-xs font-medium">
                    {t("admin.enquiries.pieces", { n: e.quantity })}
                  </span>
                )}
              </div>

              {e.message && (
                <p className="rounded-xl bg-surface/70 px-4 py-3 text-sm leading-relaxed text-fg-muted">
                  {e.message}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2 border-t border-fg/8 pt-4">
                <a href={`tel:${e.phone}`} className="flex items-center gap-1.5 rounded-lg border border-fg/12 px-3.5 py-2 text-xs font-medium transition-colors hover:bg-surface">
                  <Phone size={14} className="text-gold-ui" /> {e.phone}
                </a>
                <a href={`https://wa.me/91${e.phone}`} target="_blank" rel="noreferrer"
                   className="flex items-center gap-1.5 rounded-lg border border-fg/12 px-3.5 py-2 text-xs transition-colors hover:bg-surface">
                  <MessageCircle size={14} className="text-whatsapp" /> WhatsApp
                </a>
                {!e.isHandled ? (
                  <button onClick={() => mark(e._id, true)}
                          className="flex items-center gap-1.5 rounded-lg bg-success px-3.5 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90">
                    <Check size={14} /> {t("admin.enquiries.done")}
                  </button>
                ) : (
                  <span className="rounded-lg bg-success/12 px-3.5 py-2 text-xs font-medium text-success">
                    {t("admin.enquiries.handled")}
                  </span>
                )}
                <button onClick={() => remove(e._id, e.name)}
                        className="ml-auto grid h-9 w-9 place-items-center rounded-lg border border-fg/12 text-fg-muted transition-colors hover:border-danger hover:text-danger">
                  <Trash2 size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
