import { useEffect, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check, X, Trash2, Star, Plus, Loader2, BadgeCheck, Flag,
  MessageSquareQuote, Images, ThumbsUp, Languages, Send, ShieldOff,
} from "lucide-react";
import { api, dayIN } from "../../lib/api";
import { PageHead, Panel, Spinner, Empty } from "../../components/admin/ui";
import Stars from "../../components/Stars";
import Lightbox from "../../components/Lightbox";
import { useToast } from "../../components/Toast";
import { useLang } from "../../context/LanguageContext";

export default function ReviewsAdmin() {
  const toast = useToast();
  const { t } = useLang();

  const [reviews, setReviews] = useState(null);
  const [counts, setCounts] = useState({});
  const [filter, setFilter] = useState("pending");
  const [showAdd, setShowAdd] = useState(false);
  const [picked, setPicked] = useState(() => new Set());
  const [lightbox, setLightbox] = useState(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.adminReviews(filter);
      setReviews(res.reviews);
      setCounts(res.counts || {});
      setPicked(new Set());
    } catch (e) {
      toast.error(e.message);
    }
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  const act = async (id, payload, quiet) => {
    try {
      const res = await api.updateReview(id, payload);
      if (!quiet) toast.success(res.message || t("admin.reviews.updated"));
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

  const bulk = async (action) => {
    const ids = [...picked];
    if (!ids.length) return;
    if (action === "delete" && !window.confirm(t("admin.reviews.confirmBulkDelete", { n: ids.length }))) return;
    setBulkBusy(true);
    try {
      await api.bulkReviews(ids, action);
      toast.success(t("admin.reviews.updated"));
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBulkBusy(false);
    }
  };

  const toggle = (id) =>
    setPicked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const tabs = useMemo(
    () => [
      { k: "pending", l: t("admin.reviews.filterPending"), n: counts.pending },
      { k: "approved", l: t("admin.reviews.filterApproved"), n: counts.approved },
      { k: "verified", l: t("admin.reviews.filterVerified"), n: counts.verified },
      { k: "photos", l: t("admin.reviews.filterPhotos"), n: counts.photos },
      { k: "reported", l: t("admin.reviews.filterReported"), n: counts.reported },
      { k: "", l: t("admin.reviews.filterAll"), n: counts.all },
    ],
    [counts, t]
  );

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

      {/* tabs */}
      <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((f) => (
          <button
            key={f.k || "all"}
            onClick={() => setFilter(f.k)}
            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-all duration-300 ${
              filter === f.k
                ? "border-fg bg-ink text-on-ink"
                : "border-fg/12 bg-elevated text-fg-muted hover:border-fg/30 hover:text-fg"
            }`}
          >
            {f.l}
            {f.n > 0 && (
              <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${
                filter === f.k ? "bg-on-ink/15" : "bg-fg/8"
              }`}>
                {f.n}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* bulk bar */}
      <AnimatePresence>
        {picked.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-gold/30 bg-gold/8 px-4 py-3"
          >
            <span className="text-sm font-medium">{t("admin.reviews.selected", { n: picked.size })}</span>
            <div className="ml-auto flex flex-wrap gap-2">
              <button onClick={() => bulk("approve")} disabled={bulkBusy}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-success px-3 py-1.5 text-xs font-medium text-white hover:opacity-90">
                <Check size={13} /> {t("admin.reviews.approve")}
              </button>
              <button onClick={() => bulk("hide")} disabled={bulkBusy}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-fg/15 bg-elevated px-3 py-1.5 text-xs hover:bg-surface">
                <X size={13} /> {t("admin.reviews.hide")}
              </button>
              <button onClick={() => bulk("delete")} disabled={bulkBusy}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-danger/40 px-3 py-1.5 text-xs text-danger hover:bg-danger/10">
                <Trash2 size={13} /> {t("common.delete")}
              </button>
              <button onClick={() => setPicked(new Set())}
                      className="rounded-lg px-3 py-1.5 text-xs text-fg-muted underline-offset-2 hover:underline">
                {t("admin.reviews.clearSelection")}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!reviews ? (
        <Spinner />
      ) : !reviews.length ? (
        <Panel><Empty icon={Star} title={t("admin.reviews.none")} /></Panel>
      ) : (
        <>
          <button
            onClick={() =>
              setPicked((prev) => (prev.size === reviews.length ? new Set() : new Set(reviews.map((r) => r._id))))
            }
            className="mb-3 text-xs text-fg-muted underline-offset-2 hover:text-fg hover:underline"
          >
            {picked.size === reviews.length ? t("admin.reviews.clearSelection") : t("admin.reviews.selectAll")}
          </button>

          <div className="grid gap-4 xl:grid-cols-2">
            {reviews.map((r) => (
              <ReviewRow
                key={r._id}
                r={r}
                picked={picked.has(r._id)}
                onPick={() => toggle(r._id)}
                onAct={act}
                onReload={load}
                onRemove={remove}
                onPhoto={(i) => setLightbox({ photos: r.images.map((im) => ({ ...im, name: r.name })), index: i })}
              />
            ))}
          </div>
        </>
      )}

      <Lightbox photos={lightbox?.photos || []} index={lightbox?.index || 0} onClose={() => setLightbox(null)} />
    </>
  );
}

/* ------------------------------------------------------------------ */

function ReviewRow({ r, picked, onPick, onAct, onReload, onRemove, onPhoto }) {
  const { t } = useLang();
  const toast = useToast();
  const [replyOpen, setReplyOpen] = useState(false);
  const [reply, setReply] = useState(r.reply?.text || "");
  const [replyHi, setReplyHi] = useState(r.reply?.textHi || "");
  const [hiOpen, setHiOpen] = useState(false);
  const [titleHi, setTitleHi] = useState(r.titleHi || "");
  const [bodyHi, setBodyHi] = useState(r.bodyHi || "");
  const [saving, setSaving] = useState(false);

  const save = async (payload, msg) => {
    setSaving(true);
    try {
      await api.updateReview(r._id, payload);
      toast.success(msg);
      onReload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <article
      className={`rounded-2xl border p-5 transition-colors ${
        picked
          ? "border-gold bg-gold/8"
          : r.isApproved
            ? "border-fg/8 bg-elevated"
            : "border-gold/30 bg-gold/5"
      }`}
    >
      <div className="mb-3 flex items-start gap-3">
        <input
          type="checkbox"
          checked={picked}
          onChange={onPick}
          aria-label={r.name}
          className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-gold-ui)]"
        />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
            <span className="truncate">{r.name}</span>
            {r.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[11px] text-success">
                <BadgeCheck size={11} /> {t("admin.reviews.verified")}
              </span>
            )}
            {r.reportCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-danger/12 px-2 py-0.5 text-[11px] text-danger">
                <Flag size={11} /> {t("admin.reviews.reportedTimes", { n: r.reportCount })}
              </span>
            )}
          </p>
          <p className="mt-0.5 text-xs text-fg-muted">
            {[r.city, dayIN(r.createdAt), r.orderNumber && t("admin.reviews.orderRef", { n: r.orderNumber })]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
          r.isApproved ? "bg-success/12 text-success" : "bg-gold/18 text-gold-deep"
        }`}>
          {r.isApproved ? t("admin.reviews.live") : t("admin.reviews.pending")}
        </span>
      </div>

      <Stars value={r.rating} size={14} className="mb-2.5" showHalf={false} />
      {r.title && <p className="mb-1.5 font-display font-medium">{r.title}</p>}
      <p className="whitespace-pre-line text-sm leading-relaxed text-fg-muted">{r.body}</p>

      {r.images?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {r.images.map((img, i) => (
            <button key={img.url} onClick={() => onPhoto(i)}
                    className="h-16 w-16 overflow-hidden rounded-xl ring-1 ring-fg/10 transition-transform hover:-translate-y-0.5">
              <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted/70">
        {r.helpfulCount > 0 && (
          <span className="inline-flex items-center gap-1">
            <ThumbsUp size={11} /> {t("admin.reviews.helpfulVotes", { n: r.helpfulCount })}
          </span>
        )}
        {r.images?.length > 0 && (
          <span className="inline-flex items-center gap-1">
            <Images size={11} /> {t("admin.reviews.photoCount", { n: r.images.length })}
          </span>
        )}
      </div>

      {r.reply?.text && !replyOpen && (
        <div className="mt-3 rounded-xl bg-surface px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-gold-deep">
            <MessageSquareQuote size={12} /> {t("admin.reviews.replied")}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">{r.reply.text}</p>
        </div>
      )}

      {/* reply editor */}
      <AnimatePresence>
        {replyOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-2">
              <textarea
                className="field min-h-20 resize-y text-sm"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder={t("admin.reviews.replyPlaceholder")}
                maxLength={800}
              />
              <textarea
                className="field min-h-16 resize-y text-sm"
                value={replyHi}
                onChange={(e) => setReplyHi(e.target.value)}
                placeholder={t("admin.reviews.replyHiPlaceholder")}
                maxLength={800}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => save({ reply: { text: reply, textHi: replyHi } }, t("admin.reviews.updated"))}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-medium text-on-ink hover:opacity-90"
                >
                  {saving ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                  {t("admin.reviews.saveReply")}
                </button>
                {r.reply?.text && (
                  <button
                    onClick={() => { setReply(""); setReplyHi(""); save({ reply: { text: "" } }, t("admin.reviews.updated")); }}
                    className="rounded-lg border border-fg/12 px-3 py-2 text-xs text-fg-muted hover:border-danger hover:text-danger"
                  >
                    {t("admin.reviews.removeReply")}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* hindi editor */}
      <AnimatePresence>
        {hiOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-2 rounded-xl bg-surface/60 p-3">
              <p className="text-xs text-fg-muted">{t("admin.reviews.hindiHelp")}</p>
              <input
                className="field !min-h-10 !py-1.5 text-sm"
                value={titleHi}
                onChange={(e) => setTitleHi(e.target.value)}
                placeholder={t("admin.reviews.hindiTitle")}
                maxLength={100}
              />
              <textarea
                className="field min-h-20 resize-y text-sm"
                value={bodyHi}
                onChange={(e) => setBodyHi(e.target.value)}
                placeholder={t("admin.reviews.hindiBody")}
                maxLength={1500}
              />
              <button
                onClick={() => save({ titleHi, bodyHi }, t("admin.reviews.hindiSaved"))}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-medium text-on-ink hover:opacity-90"
              >
                {saving ? <Loader2 size={13} className="animate-spin" /> : <Languages size={13} />}
                {t("admin.reviews.saveHindi")}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* actions */}
      <div className="mt-4 flex flex-wrap gap-2 border-t border-fg/8 pt-4">
        {!r.isApproved ? (
          <Act onClick={() => onAct(r._id, { isApproved: true })} tone="success" icon={Check}>
            {t("admin.reviews.approve")}
          </Act>
        ) : (
          <Act onClick={() => onAct(r._id, { isApproved: false })} icon={X}>
            {t("admin.reviews.hide")}
          </Act>
        )}

        <Act onClick={() => onAct(r._id, { isFeatured: !r.isFeatured })} on={r.isFeatured} icon={Star}>
          {r.isFeatured ? t("admin.reviews.featured") : t("admin.reviews.feature")}
        </Act>

        <Act onClick={() => setReplyOpen((v) => !v)} on={replyOpen || !!r.reply?.text} icon={MessageSquareQuote}>
          {t("admin.reviews.reply")}
        </Act>

        <Act onClick={() => setHiOpen((v) => !v)} on={hiOpen || !!r.bodyHi} icon={Languages}>
          हिंदी
        </Act>

        {r.isVerified ? (
          <Act onClick={() => onAct(r._id, { isVerified: false })} icon={ShieldOff}>
            {t("admin.reviews.unmarkVerified")}
          </Act>
        ) : (
          <Act onClick={() => onAct(r._id, { isVerified: true })} icon={BadgeCheck}>
            {t("admin.reviews.markVerified")}
          </Act>
        )}

        {r.reportCount > 0 && (
          <Act onClick={() => onAct(r._id, { clearReports: true })} icon={Flag}>
            {t("admin.reviews.clearReports")}
          </Act>
        )}

        <button
          onClick={() => onRemove(r._id, r.name)}
          aria-label={t("common.delete")}
          className="ml-auto grid h-9 w-9 place-items-center rounded-lg border border-fg/12 text-fg-muted
                     transition-colors hover:border-danger hover:text-danger"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </article>
  );
}

function Act({ children, onClick, icon: Icon, on, tone }) {
  const base =
    tone === "success"
      ? "bg-success text-white hover:opacity-90 border-transparent"
      : on
        ? "border-gold bg-gold/10 text-gold-deep"
        : "border-fg/12 text-fg-muted hover:border-fg/35 hover:text-fg";
  return (
    <button onClick={onClick} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition-colors ${base}`}>
      <Icon size={13} className={on && tone !== "success" ? "fill-gold-ui/30" : ""} /> {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */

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
