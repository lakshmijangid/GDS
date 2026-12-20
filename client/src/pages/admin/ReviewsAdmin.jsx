import { useEffect, useState, useCallback } from "react";
import { Check, X, Trash2, Star, Plus, Loader2 } from "lucide-react";
import { api, dayIN } from "../../lib/api";
import { PageHead, Panel, Spinner, Empty } from "../../components/admin/ui";
import Stars from "../../components/Stars";
import { useToast } from "../../components/Toast";
import { useLang } from "../../context/LanguageContext";

export default function ReviewsAdmin() {
  const toast = useToast();
  const { t } = useLang();
  const [reviews, setReviews] = useState(null);
  const [filter, setFilter] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.adminReviews(filter);
      setReviews(res.reviews);
    } catch (e) {
      toast.error(e.message);
    }
  }, [filter]); // eslint-disable-line

  useEffect(() => { load(); }, [load]);

  const act = async (id, payload) => {
    try {
      await api.updateReview(id, payload);
      toast.success(t("admin.reviews.updated"));
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async (id, name) => {
    if (!window.confirm(t("admin.reviews.confirmDelete", { name }))) return;
    try {
      await api.deleteReview(id);
      toast.success(t("admin.reviews.deleted"));
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHead
        title={t("admin.reviews.title")}
        subtitle={t("admin.reviews.subtitle")}
        action={
          <button onClick={() => setShowAdd((v) => !v)} className="btn-outline !min-h-11 text-sm">
            {showAdd ? <X size={16} /> : <Plus size={16} />}
            {showAdd ? t("common.close") : t("admin.reviews.addReview")}
          </button>
        }
      />

      {showAdd && <AddReview onDone={() => { setShowAdd(false); load(); }} />}

      <div className="mb-5 flex gap-2">
        {[
          { k: "", l: t("admin.reviews.filterAll") },
          { k: "pending", l: t("admin.reviews.filterPending") },
          { k: "approved", l: t("admin.reviews.filterApproved") },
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

      {!reviews ? (
        <Spinner />
      ) : !reviews.length ? (
        <Panel><Empty icon={Star} title={t("admin.reviews.none")} /></Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <article key={r._id} className={`rounded-2xl border p-5 ${
              r.isApproved ? "border-fg/8 bg-elevated" : "border-gold/30 bg-gold/5"
            }`}>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{r.name}</p>
                  <p className="text-xs text-fg-muted">
                    {r.city && `${r.city} · `}{dayIN(r.createdAt)}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                  r.isApproved ? "bg-success/12 text-success" : "bg-gold/18 text-gold-deep"
                }`}>
                  {r.isApproved ? t("admin.reviews.live") : t("admin.reviews.pending")}
                </span>
              </div>

              <Stars value={r.rating} size={14} className="mb-2.5" />
              {r.title && <p className="mb-1.5 font-display font-medium">{r.title}</p>}
              <p className="text-sm leading-relaxed text-fg-muted">{r.body}</p>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-fg/8 pt-4">
                {!r.isApproved ? (
                  <button onClick={() => act(r._id, { isApproved: true })}
                          className="flex items-center gap-1.5 rounded-lg bg-success px-3.5 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90">
                    <Check size={14} /> {t("admin.reviews.approve")}
                  </button>
                ) : (
                  <button onClick={() => act(r._id, { isApproved: false })}
                          className="flex items-center gap-1.5 rounded-lg border border-fg/12 px-3.5 py-2 text-xs transition-colors hover:bg-surface">
                    <X size={14} /> {t("admin.reviews.hide")}
                  </button>
                )}
                <button onClick={() => act(r._id, { isFeatured: !r.isFeatured })}
                        className={`flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs transition-colors ${
                          r.isFeatured ? "border-gold bg-gold/10 text-gold-deep" : "border-fg/12 hover:bg-surface"
                        }`}>
                  <Star size={14} className={r.isFeatured ? "fill-gold-ui" : ""} />
                  {r.isFeatured ? t("admin.reviews.featured") : t("admin.reviews.feature")}
                </button>
                <button onClick={() => remove(r._id, r.name)}
                        className="ml-auto flex items-center gap-1.5 rounded-lg border border-fg/12 px-3 py-2 text-xs text-fg-muted transition-colors hover:border-danger hover:text-danger">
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

function AddReview({ onDone }) {
  const toast = useToast();
  const { t } = useLang();
  const [form, setForm] = useState({ name: "", city: "", rating: 5, title: "", body: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.addReview({ ...form, isApproved: true });
      toast.success(t("admin.reviews.added"));
      onDone();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title={t("admin.reviews.newReview")} className="mb-5">
      <form onSubmit={submit} className="grid gap-4 p-5 sm:grid-cols-2">
        <div>
          <label className="label">{t("reviews.name")} *</label>
          <input className="field" value={form.name} required
                 onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <label className="label">{t("reviews.city")}</label>
          <input className="field" value={form.city}
                 onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
        </div>
        <div>
          <label className="label">{t("reviews.rating")}</label>
          <select className="field" value={form.rating}
                  onChange={(e) => setForm((f) => ({ ...f, rating: Number(e.target.value) }))}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{t("admin.reviews.star", { n })}</option>)}
          </select>
        </div>
        <div>
          <label className="label">{t("reviews.reviewTitle")}</label>
          <input className="field" value={form.title}
                 onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">{t("reviews.body")} *</label>
          <textarea className="field min-h-24 resize-y" value={form.body} required
                    onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? <Loader2 size={17} className="animate-spin" /> : <Plus size={17} />}
            {t("common.add")}
          </button>
        </div>
      </form>
    </Panel>
  );
}
