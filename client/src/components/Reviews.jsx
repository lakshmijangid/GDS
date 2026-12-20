import { useState } from "react";
import { motion } from "framer-motion";
import { Quote, PenLine, X } from "lucide-react";
import Reveal, { RevealGroup, RevealItem } from "./Reveal";
import Stars from "./Stars";
import { useSite } from "../context/SiteContext";
import { api } from "../lib/api";
import { useToast } from "./Toast";
import { useLang } from "../context/LanguageContext";

export default function Reviews() {
  const { reviews, rating } = useSite();
  const { t } = useLang();
  const [showForm, setShowForm] = useState(false);

  if (!reviews?.length) return null;

  return (
    <section id="reviews" className="section">
      <div className="container-x">
        <Reveal className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <p className="eyebrow mb-4">{t("reviews.eyebrow")}</p>
          <h2 className="text-[2rem] sm:text-5xl">
            {t("reviews.titleA")} <span className="italic text-gold-deep">{t("reviews.titleB")}</span>
          </h2>
          {rating?.count > 0 && (
            <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-fg/10 bg-elevated/60 px-5 py-2.5 backdrop-blur-sm">
              <Stars value={rating.avg} size={17} />
              <span className="text-sm text-fg-muted">
                {t("reviews.ratingLine", { avg: rating.avg, n: rating.count })}
              </span>
            </div>
          )}
        </Reveal>

        <RevealGroup className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <RevealItem key={r._id}>
              <article className="card relative h-full p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-lg">
                <Quote size={30} className="mb-4 text-gold-ui/25" strokeWidth={1.5} />
                <Stars value={r.rating} size={14} className="mb-3" />
                {r.title && <h3 className="mb-2 text-lg leading-snug">{r.title}</h3>}
                <p className="text-[15px] leading-relaxed text-fg-muted">{r.body}</p>
                <footer className="mt-5 flex items-center gap-3 border-t border-fg/8 pt-4">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-xs font-semibold text-on-ink">
                    {r.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-medium">{r.name}</p>
                    {r.city && <p className="text-xs text-fg-muted/70">{r.city}</p>}
                  </div>
                </footer>
              </article>
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal className="mt-10 text-center">
          <button onClick={() => setShowForm((v) => !v)} className="btn-outline">
            {showForm ? <X size={17} /> : <PenLine size={17} />}
            {showForm ? t("common.close") : t("reviews.writeReview")}
          </button>
        </Reveal>

        {showForm && <ReviewForm onDone={() => setShowForm(false)} />}
      </div>
    </section>
  );
}

function ReviewForm({ onDone }) {
  const toast = useToast();
  const { t } = useLang();
  const [form, setForm] = useState({ name: "", city: "", rating: 5, title: "", body: "" });
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.submitReview(form);
      toast.success(res.message);
      onDone();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      onSubmit={submit}
      className="card mx-auto mt-6 max-w-xl p-7"
    >
      <h3 className="mb-5 text-xl">{t("reviews.formTitle")}</h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="rv-name">{t("reviews.name")} *</label>
          <input id="rv-name" className="field" value={form.name} onChange={set("name")} required maxLength={60} />
        </div>
        <div>
          <label className="label" htmlFor="rv-city">{t("reviews.city")}</label>
          <input id="rv-city" className="field" value={form.city} onChange={set("city")} maxLength={60} />
        </div>
      </div>

      <div className="mt-4">
        <span className="label">{t("reviews.rating")} *</span>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setForm((f) => ({ ...f, rating: n }))}
              className={`h-11 w-11 rounded-xl border text-sm font-medium transition-all ${
                form.rating >= n
                  ? "border-gold bg-gold text-navy-950"
                  : "border-fg/15 bg-elevated text-fg-muted hover:border-fg/30"
              }`}
              aria-label={`${n} star`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <label className="label" htmlFor="rv-title">{t("reviews.reviewTitle")}</label>
        <input id="rv-title" className="field" value={form.title} onChange={set("title")} maxLength={100}
               placeholder={t("reviews.titlePlaceholder")} />
      </div>

      <div className="mt-4">
        <label className="label" htmlFor="rv-body">{t("reviews.body")} *</label>
        <textarea id="rv-body" className="field min-h-28 resize-y" value={form.body} onChange={set("body")}
                  required maxLength={1000} placeholder={t("reviews.bodyPlaceholder")} />
      </div>

      <button type="submit" disabled={busy} className="btn-primary mt-6 w-full">
        {busy ? t("common.sending") : t("reviews.submit")}
      </button>
      <p className="mt-3 text-center text-xs text-fg-muted/70">
        {t("reviews.afterSubmit")}
      </p>
    </motion.form>
  );
}
