import { useState } from "react";
import { Building2, Send } from "lucide-react";
import Reveal from "./Reveal";
import { api } from "../lib/api";
import { useToast } from "./Toast";
import { useLang } from "../context/LanguageContext";

/**
 * Dealer / bulk order enquiry — is category mein B2B orders
 * (old age homes, hospitals, NGOs, distributors) se achha revenue aata hai.
 */
export default function BulkEnquiry() {
  const toast = useToast();
  const { t } = useLang();
  const [form, setForm] = useState({ name: "", phone: "", city: "", quantity: 10, message: "" });
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: null }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const res = await api.submitEnquiry({ ...form, type: "bulk" });
      toast.success(res.message);
      setForm({ name: "", phone: "", city: "", quantity: 10, message: "" });
    } catch (err) {
      setErrors(err.fields || {});
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="bulk" className="section bg-surface">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <span className="mb-5 inline-grid h-12 w-12 place-items-center rounded-2xl bg-ink text-gold-light">
            <Building2 size={21} strokeWidth={1.6} />
          </span>
          <p className="eyebrow mb-4">{t("bulk.eyebrow")}</p>
          <h2 className="text-[2rem] sm:text-[2.75rem]">
            {t("bulk.titleA")} <span className="italic text-gold-deep">{t("bulk.titleB")}</span>
          </h2>
          <p className="mt-5 max-w-lg leading-relaxed text-fg-muted">
            {t("bulk.subtitle")}
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={submit} className="card p-7">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="bq-name">{t("bulk.name")} *</label>
                <input id="bq-name" className={`field ${errors.name ? "field-error" : ""}`}
                       value={form.name} onChange={set("name")} required maxLength={60} />
              </div>
              <div>
                <label className="label" htmlFor="bq-phone">{t("bulk.phone")} *</label>
                <input id="bq-phone" type="tel" inputMode="numeric" maxLength={10}
                       className={`field ${errors.phone ? "field-error" : ""}`}
                       value={form.phone}
                       onChange={(e) => {
                         setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }));
                         setErrors((x) => ({ ...x, phone: null }));
                       }}
                       required placeholder={t("bulk.phonePlaceholder")} />
                {errors.phone && <p className="mt-1.5 text-xs text-danger">{errors.phone}</p>}
              </div>
              <div>
                <label className="label" htmlFor="bq-city">{t("bulk.city")}</label>
                <input id="bq-city" className="field" value={form.city} onChange={set("city")} maxLength={60} />
              </div>
              <div>
                <label className="label" htmlFor="bq-qty">{t("bulk.quantity")}</label>
                <input id="bq-qty" type="number" min="1" className="field"
                       value={form.quantity} onChange={set("quantity")} />
              </div>
            </div>

            <div className="mt-4">
              <label className="label" htmlFor="bq-msg">{t("bulk.message")}</label>
              <textarea id="bq-msg" className="field min-h-24 resize-y" value={form.message}
                        onChange={set("message")} maxLength={1000}
                        placeholder={t("bulk.messagePlaceholder")} />
            </div>

            <button type="submit" disabled={busy} className="btn-primary mt-6 w-full">
              <Send size={17} />
              {busy ? t("common.sending") : t("bulk.submit")}
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
