import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, BadgeCheck, Loader2, Camera, Trash2, Send, PartyPopper,
  ShieldCheck, ArrowRight, ArrowLeft,
} from "lucide-react";
import { StarPicker } from "./Stars";
import { api } from "../lib/api";
import { useToast } from "./Toast";
import { useLang } from "../context/LanguageContext";

const MAX_PHOTOS = 4;
const MAX_MB = 6;
const BODY_MAX = 1500;

/**
 * Review likhne ka modal.
 *
 * Do raste:
 *  1. Order verify karke  → "Verified buyer" badge, review turant live
 *  2. Bina verify kiye    → admin ke approve karne ke baad dikhega
 *
 * prefill: { orderNumber, phone } — Track Order page se seedha verified flow.
 */
export default function WriteReview({ open, onClose, onPosted, prefill }) {
  const { t } = useLang();
  const toast = useToast();

  const [step, setStep] = useState("verify");       // verify | write | done
  const [buyer, setBuyer] = useState(null);          // verified order ka data
  const [token, setToken] = useState("");
  const [posted, setPosted] = useState(null);        // { approved }

  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [checking, setChecking] = useState(false);
  const [verifyError, setVerifyError] = useState("");

  const [form, setForm] = useState({ name: "", city: "", rating: 0, title: "", body: "" });
  const [photos, setPhotos] = useState([]);          // [{url, publicId, width, height}]
  const [uploading, setUploading] = useState(0);     // 0-100, 0 = idle
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  /* modal khulte hi reset + prefill */
  useEffect(() => {
    if (!open) return;
    setStep("verify");
    setBuyer(null);
    setToken("");
    setPosted(null);
    setVerifyError("");
    setForm({ name: "", city: "", rating: 0, title: "", body: "" });
    setPhotos([]);
    setOrderNumber(prefill?.orderNumber || "");
    setPhone(prefill?.phone || "");
  }, [open, prefill]);

  /* Track Order se aaye to apne aap verify kar lo */
  useEffect(() => {
    if (open && prefill?.orderNumber && prefill?.phone) verify(prefill.orderNumber, prefill.phone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, prefill]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  async function verify(num, ph) {
    setChecking(true);
    setVerifyError("");
    try {
      const res = await api.verifyOrderForReview(String(num).trim(), String(ph).trim());
      setBuyer(res.buyer);
      setToken(res.token);
      setForm((f) => ({ ...f, name: res.buyer.name || f.name, city: res.buyer.city || f.city }));
      setStep("write");
    } catch (err) {
      setVerifyError(err.message);
    } finally {
      setChecking(false);
    }
  }

  async function pickPhotos(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) return toast.error(t("upload.full"));

    const tooBig = files.find((f) => f.size > MAX_MB * 1024 * 1024);
    if (tooBig) return toast.error(t("upload.hint", { mb: MAX_MB }));

    setUploading(1);
    try {
      const res = await api.uploadReviewImages(files.slice(0, room), (p) => setUploading(Math.max(1, p)));
      setPhotos((prev) => [...prev, ...(res.images || [])].slice(0, MAX_PHOTOS));
    } catch (err) {
      toast.error(err.message || t("upload.failed"));
    } finally {
      setUploading(0);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.rating) return toast.error(t("reviews.ratingRequired"));
    setBusy(true);
    try {
      const res = await api.submitReview({
        ...form,
        images: photos,
        token: token || undefined,
      });
      setPosted({ approved: res.approved });
      setStep("done");
      onPosted?.(res);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/55 backdrop-blur-sm sm:items-center sm:p-6"
      >
        <motion.div
          initial={{ y: "100%", opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0.6 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={t("reviews.writeTitle")}
          className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem]
                     border border-fg/10 bg-bg shadow-2xl sm:max-h-[88vh] sm:rounded-[1.75rem]"
        >
          {/* phone ka grab handle */}
          <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-fg/15 sm:hidden" />

          <header className="flex shrink-0 items-center justify-between gap-3 px-5 py-4">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-semibold">{t("reviews.writeTitle")}</h2>
              {step !== "done" && (
                <p className="mt-0.5 truncate text-xs text-fg-muted">
                  {step === "verify" ? t("reviews.stepVerify") : t("reviews.stepWrite")}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              aria-label={t("common.close")}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-fg/12
                         text-fg-muted transition-colors active:bg-surface"
            >
              <X size={19} />
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {/* ---------------- step 1: order verify ---------------- */}
            {step === "verify" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex gap-3 rounded-2xl bg-gold/8 p-4 ring-1 ring-gold/20">
                  <BadgeCheck size={20} className="mt-0.5 shrink-0 text-gold-deep" />
                  <p className="text-[13.5px] leading-relaxed text-fg-muted">{t("reviews.verifyIntro")}</p>
                </div>

                <form
                  onSubmit={(e) => { e.preventDefault(); verify(orderNumber, phone); }}
                  className="mt-5 space-y-4"
                >
                  <div>
                    <label className="label" htmlFor="wr-order">{t("reviews.orderNumber")}</label>
                    <input
                      id="wr-order"
                      className="field font-mono uppercase"
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      placeholder={t("reviews.orderNumberPlaceholder")}
                      autoComplete="off"
                      required
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="wr-phone">{t("reviews.orderPhone")}</label>
                    <input
                      id="wr-phone"
                      className="field"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9929485161"
                      required
                    />
                  </div>

                  {verifyError && (
                    <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{verifyError}</p>
                  )}

                  <button type="submit" disabled={checking} className="btn-gold w-full">
                    {checking ? <Loader2 size={17} className="animate-spin" /> : <ShieldCheck size={17} />}
                    {checking ? t("reviews.verifying") : t("reviews.verify")}
                  </button>
                </form>

                <div className="my-5 flex items-center gap-3 text-xs text-fg-muted/60">
                  <span className="h-px flex-1 bg-fg/10" /> {t("common.or")} <span className="h-px flex-1 bg-fg/10" />
                </div>

                <button onClick={() => setStep("write")} className="btn-outline w-full">
                  {t("reviews.skipVerify")} <ArrowRight size={16} />
                </button>
              </motion.div>
            )}

            {/* ---------------- step 2: review ---------------- */}
            {step === "write" && (
              <motion.form
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                onSubmit={submit}
                className="space-y-5 pb-2"
              >
                {buyer ? (
                  <div className="flex items-center gap-3 rounded-2xl bg-success/10 px-4 py-3 ring-1 ring-success/20">
                    <BadgeCheck size={19} className="shrink-0 text-success" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{t("reviews.verifiedAs", { name: buyer.name })}</p>
                      <p className="truncate text-xs text-fg-muted">{buyer.orderNumber}</p>
                    </div>
                    {!prefill && (
                      <button
                        type="button"
                        onClick={() => { setBuyer(null); setToken(""); setStep("verify"); }}
                        className="shrink-0 text-xs text-fg-muted underline underline-offset-2"
                      >
                        {t("reviews.changeOrder")}
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStep("verify")}
                    className="flex items-center gap-1.5 text-xs text-fg-muted transition-colors hover:text-fg"
                  >
                    <ArrowLeft size={14} /> {t("reviews.stepVerify")}
                  </button>
                )}

                <div>
                  <span className="label">{t("reviews.rating")} *</span>
                  <StarPicker value={form.rating} onChange={(n) => setForm((f) => ({ ...f, rating: n }))} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="wr-name">{t("reviews.name")} *</label>
                    <input id="wr-name" className="field" value={form.name} onChange={set("name")} required maxLength={60} />
                  </div>
                  <div>
                    <label className="label" htmlFor="wr-city">{t("reviews.city")}</label>
                    <input id="wr-city" className="field" value={form.city} onChange={set("city")} maxLength={60} />
                  </div>
                </div>

                <div>
                  <label className="label" htmlFor="wr-title">{t("reviews.reviewTitle")}</label>
                  <input
                    id="wr-title"
                    className="field"
                    value={form.title}
                    onChange={set("title")}
                    maxLength={100}
                    placeholder={t("reviews.titlePlaceholder")}
                  />
                </div>

                <div>
                  <label className="label" htmlFor="wr-body">{t("reviews.body")} *</label>
                  <textarea
                    id="wr-body"
                    className="field min-h-32 resize-y"
                    value={form.body}
                    onChange={set("body")}
                    required
                    minLength={10}
                    maxLength={BODY_MAX}
                    placeholder={t("reviews.bodyPlaceholder")}
                  />
                  <p className="mt-1 text-right text-xs text-fg-muted/60 tabular-nums">
                    {t("reviews.charsLeft", { n: BODY_MAX - form.body.length })}
                  </p>
                </div>

                {/* photos */}
                <div>
                  <span className="label">{t("reviews.addPhotos")}</span>
                  <div className="flex flex-wrap gap-2.5">
                    {photos.map((p, i) => (
                      <motion.div
                        key={p.url}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="group relative h-20 w-20 overflow-hidden rounded-2xl ring-1 ring-fg/10"
                      >
                        <img src={p.url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhotos((prev) => prev.filter((_, j) => j !== i))}
                          aria-label={t("reviews.removePhoto")}
                          className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full
                                     bg-navy-950/75 text-on-ink backdrop-blur-sm transition-colors hover:bg-danger"
                        >
                          <Trash2 size={13} />
                        </button>
                      </motion.div>
                    ))}

                    {photos.length < MAX_PHOTOS && (
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading > 0}
                        className="grid h-20 w-20 place-items-center gap-1 rounded-2xl border-2 border-dashed
                                   border-fg/15 text-fg-muted transition-colors hover:border-gold/50
                                   hover:text-gold-deep disabled:opacity-60"
                      >
                        {uploading > 0 ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            <span className="text-[10px] tabular-nums">{uploading}%</span>
                          </>
                        ) : (
                          <>
                            <Camera size={19} />
                            <span className="text-[10px]">{t("reviews.addPhotos")}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => pickPhotos(e.target.files)}
                  />
                  <p className="mt-2 text-xs text-fg-muted/70">
                    {t("reviews.photosHint", { max: MAX_PHOTOS, mb: MAX_MB })}
                  </p>
                </div>

                <div className="sticky bottom-0 -mx-5 border-t border-fg/8 bg-bg/95 px-5 pb-1 pt-3 backdrop-blur-xl">
                  <button type="submit" disabled={busy || uploading > 0} className="btn-gold w-full">
                    {busy ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />}
                    {busy ? t("reviews.submitting") : t("reviews.submit")}
                  </button>
                  <p className="mt-2 text-center text-xs text-fg-muted/70">
                    {buyer ? t("reviews.verifiedNote") : t("reviews.unverifiedNote")}
                  </p>
                </div>
              </motion.form>
            )}

            {/* ---------------- step 3: thank you ---------------- */}
            {step === "done" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center py-10 text-center"
              >
                <span className="grid h-16 w-16 place-items-center rounded-full bg-gold/15 text-gold-deep">
                  <PartyPopper size={28} />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold">{t("reviews.thanksTitle")}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-fg-muted">
                  {posted?.approved ? t("reviews.thanksLive") : t("reviews.thanksPending")}
                </p>
                <button onClick={onClose} className="btn-gold mt-7 w-full max-w-xs">
                  {t("reviews.done")}
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
