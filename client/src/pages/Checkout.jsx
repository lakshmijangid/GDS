import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft, Banknote, ShieldCheck, Truck, Minus, Plus,
  Loader2, CreditCard, Lock,
} from "lucide-react";
import { useSite } from "../context/SiteContext";
import { api, inr } from "../lib/api";
import { useToast } from "../components/Toast";
import { useLang } from "../context/LanguageContext";

const STATES = [
  ["Andhra Pradesh", "आंध्र प्रदेश"], ["Arunachal Pradesh", "अरुणाचल प्रदेश"],
  ["Assam", "असम"], ["Bihar", "बिहार"], ["Chhattisgarh", "छत्तीसगढ़"],
  ["Goa", "गोवा"], ["Gujarat", "गुजरात"], ["Haryana", "हरियाणा"],
  ["Himachal Pradesh", "हिमाचल प्रदेश"], ["Jharkhand", "झारखंड"],
  ["Karnataka", "कर्नाटक"], ["Kerala", "केरल"], ["Madhya Pradesh", "मध्य प्रदेश"],
  ["Maharashtra", "महाराष्ट्र"], ["Manipur", "मणिपुर"], ["Meghalaya", "मेघालय"],
  ["Mizoram", "मिज़ोरम"], ["Nagaland", "नागालैंड"], ["Odisha", "ओडिशा"],
  ["Punjab", "पंजाब"], ["Rajasthan", "राजस्थान"], ["Sikkim", "सिक्किम"],
  ["Tamil Nadu", "तमिलनाडु"], ["Telangana", "तेलंगाना"], ["Tripura", "त्रिपुरा"],
  ["Uttar Pradesh", "उत्तर प्रदेश"], ["Uttarakhand", "उत्तराखंड"],
  ["West Bengal", "पश्चिम बंगाल"],
  ["Andaman and Nicobar Islands", "अंडमान और निकोबार द्वीपसमूह"],
  ["Chandigarh", "चंडीगढ़"],
  ["Dadra and Nagar Haveli and Daman and Diu", "दादरा और नगर हवेली तथा दमन और दीव"],
  ["Delhi", "दिल्ली"], ["Jammu and Kashmir", "जम्मू और कश्मीर"],
  ["Ladakh", "लद्दाख"], ["Lakshadweep", "लक्षद्वीप"], ["Puducherry", "पुदुचेरी"],
];

export default function Checkout() {
  const { product, settings, loading } = useSite();
  const toast = useToast();
  const { t, lang } = useLang();
  const navigate = useNavigate();

  const [variantId, setVariantId] = useState("");
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: "", phone: "", altPhone: "", email: "",
    line1: "", landmark: "", city: "", state: "", pincode: "",
    customerNote: "",
  });

  const variants = product?.variants || [];
  const selected = useMemo(
    () => variants.find((v) => v._id === variantId) || variants.find((v) => v.stock > 0) || variants[0],
    [variants, variantId]
  );

  const unitPrice = (product?.price || 0) + (selected?.priceDiff || 0);
  const subtotal = unitPrice * qty;
  let shipping = settings?.shippingFee || 0;
  if (settings?.freeShippingAbove > 0 && subtotal >= settings.freeShippingAbove) shipping = 0;
  const codFee = settings?.codExtraFee || 0;
  const total = subtotal + shipping + codFee;

  const maxQty = Math.min(10, selected?.stock ?? 10);

  const set = (k) => (e) => {
    let v = e.target.value;
    if (k === "phone" || k === "altPhone") v = v.replace(/\D/g, "").slice(0, 10);
    if (k === "pincode") v = v.replace(/\D/g, "").slice(0, 6);
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((x) => ({ ...x, [k]: null, [`customer.${k}`]: null, [`address.${k}`]: null }));
  };

  const errOf = (k) => errors[k] || errors[`customer.${k}`] || errors[`address.${k}`];

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = t("checkout.errName");
    if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = t("checkout.errPhone");
    if (form.altPhone && !/^[6-9]\d{9}$/.test(form.altPhone)) e.altPhone = t("checkout.errAltPhone");
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = t("checkout.errEmail");
    if (!form.line1.trim()) e.line1 = t("checkout.errAddress");
    if (!form.city.trim()) e.city = t("checkout.errCity");
    if (!form.state) e.state = t("checkout.errState");
    if (!/^[1-9]\d{5}$/.test(form.pincode)) e.pincode = t("checkout.errPincode");
    setErrors(e);
    if (Object.keys(e).length) {
      toast.error(t("checkout.fixFields"));
      const first = document.querySelector(".field-error");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.focus?.();
      return false;
    }
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setBusy(true);
    try {
      const res = await api.placeOrder({
        customer: {
          name: form.name, phone: form.phone,
          altPhone: form.altPhone, email: form.email,
        },
        address: {
          line1: form.line1, landmark: form.landmark,
          city: form.city, state: form.state, pincode: form.pincode,
        },
        variantId: selected?._id,
        qty,
        customerNote: form.customerNote,
      });
      navigate("/order-success", { state: { order: res.order } });
    } catch (err) {
      setErrors(err.fields || {});
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 size={28} className="animate-spin text-gold-ui" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <h1 className="mb-3 text-2xl">{t("checkout.unavailable")}</h1>
          <Link to="/" className="btn-outline">{t("checkout.goHome")}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface pt-24 pb-28 sm:pb-20">
      <div className="container-x px-5 sm:px-8">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg">
          <ArrowLeft size={16} /> {t("common.back")}
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="text-3xl sm:text-4xl">{t("checkout.title")}</h1>
          <p className="mt-2 text-fg-muted">
            {t("checkout.subtitle")}
          </p>
        </motion.div>

        <form onSubmit={submit} className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          {/* ---------------- LEFT: form ---------------- */}
          <div className="space-y-6">
            {/* Variant + qty */}
            {variants.length > 0 && (
              <section className="card p-6 sm:p-7">
                <h2 className="mb-5 text-xl">{t("checkout.step1")}</h2>

                <div className="grid gap-3 sm:grid-cols-2">
                  {variants.map((v) => {
                    const out = v.stock === 0;
                    const isSel = selected?._id === v._id;
                    return (
                      <button
                        key={v._id}
                        type="button"
                        disabled={out}
                        onClick={() => { setVariantId(v._id); setQty(1); }}
                        className={`rounded-2xl border-2 p-4 text-left transition-all duration-300 ${
                          isSel ? "border-gold bg-gold/5"
                                : out ? "cursor-not-allowed border-fg/8 bg-ink/3 opacity-50"
                                      : "border-fg/10 bg-elevated hover:border-fg/25"
                        }`}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-medium">{v.label}</span>
                          {isSel && <span className="h-2.5 w-2.5 rounded-full bg-gold-ui" />}
                        </span>
                        {v.note && <span className="mt-0.5 block text-xs text-fg-muted/70">{v.note}</span>}
                        <span className="mt-2 block text-xs">
                          {out ? (
                            <span className="text-danger">{t("common.outOfStock")}</span>
                          ) : v.stock <= 5 ? (
                            <span className="text-gold-deep">{t("common.onlyLeft", { n: v.stock })}</span>
                          ) : (
                            <span className="text-fg-muted/60">{t("common.inStock")}</span>
                          )}
                          {v.priceDiff > 0 && (
                            <span className="ml-2 text-fg-muted">+{inr(v.priceDiff)}</span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 flex items-center gap-4">
                  <span className="label !mb-0">{t("common.qty")}</span>
                  <div className="flex items-center gap-1 rounded-full border border-fg/12 bg-elevated p-1">
                    <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}
                            disabled={qty <= 1} aria-label={t("checkout.decrease")}
                            className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-surface disabled:opacity-30">
                      <Minus size={16} />
                    </button>
                    <span className="w-10 text-center font-medium tabular-nums">{qty}</span>
                    <button type="button" onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                            disabled={qty >= maxQty} aria-label={t("checkout.increase")}
                            className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-surface disabled:opacity-30">
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Contact */}
            <section className="card p-6 sm:p-7">
              <h2 className="mb-5 text-xl">{t("checkout.step2")}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="co-name">{t("checkout.fullName")} *</label>
                  <input id="co-name" autoComplete="name"
                         className={`field ${errOf("name") ? "field-error" : ""}`}
                         value={form.name} onChange={set("name")} />
                  {errOf("name") && <p className="mt-1.5 text-xs text-danger">{errOf("name")}</p>}
                </div>

                <div>
                  <label className="label" htmlFor="co-phone">{t("checkout.phone")} *</label>
                  <input id="co-phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder={t("bulk.phonePlaceholder")}
                         className={`field ${errOf("phone") ? "field-error" : ""}`}
                         value={form.phone} onChange={set("phone")} />
                  {errOf("phone") && <p className="mt-1.5 text-xs text-danger">{errOf("phone")}</p>}
                  <p className="mt-1.5 text-xs text-fg-muted/70">{t("checkout.phoneHelp")}</p>
                </div>

                <div>
                  <label className="label" htmlFor="co-alt">{t("checkout.altPhone")} ({t("common.optional")})</label>
                  <input id="co-alt" type="tel" inputMode="numeric"
                         className={`field ${errOf("altPhone") ? "field-error" : ""}`}
                         value={form.altPhone} onChange={set("altPhone")} />
                  {errOf("altPhone") && <p className="mt-1.5 text-xs text-danger">{errOf("altPhone")}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="label" htmlFor="co-email">{t("checkout.email")} ({t("common.optional")})</label>
                  <input id="co-email" type="email" autoComplete="email"
                         className={`field ${errOf("email") ? "field-error" : ""}`}
                         value={form.email} onChange={set("email")} />
                  {errOf("email") && <p className="mt-1.5 text-xs text-danger">{errOf("email")}</p>}
                </div>
              </div>
            </section>

            {/* Address */}
            <section className="card p-6 sm:p-7">
              <h2 className="mb-5 text-xl">{t("checkout.step3")}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="co-line1">{t("checkout.line1")} *</label>
                  <textarea id="co-line1" autoComplete="street-address"
                            className={`field min-h-24 resize-y ${errOf("line1") ? "field-error" : ""}`}
                            value={form.line1} onChange={set("line1")} />
                  {errOf("line1") && <p className="mt-1.5 text-xs text-danger">{errOf("line1")}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="label" htmlFor="co-landmark">{t("checkout.landmark")} ({t("common.optional")})</label>
                  <input id="co-landmark" className="field" value={form.landmark} onChange={set("landmark")}
                         placeholder={t("checkout.landmarkPlaceholder")} />
                </div>

                <div>
                  <label className="label" htmlFor="co-pincode">{t("checkout.pincode")} *</label>
                  <input id="co-pincode" type="text" inputMode="numeric" autoComplete="postal-code"
                         className={`field ${errOf("pincode") ? "field-error" : ""}`}
                         value={form.pincode} onChange={set("pincode")} />
                  {errOf("pincode") && <p className="mt-1.5 text-xs text-danger">{errOf("pincode")}</p>}
                </div>

                <div>
                  <label className="label" htmlFor="co-city">{t("checkout.city")} *</label>
                  <input id="co-city" autoComplete="address-level2"
                         className={`field ${errOf("city") ? "field-error" : ""}`}
                         value={form.city} onChange={set("city")} />
                  {errOf("city") && <p className="mt-1.5 text-xs text-danger">{errOf("city")}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="label" htmlFor="co-state">{t("checkout.state")} *</label>
                  <select id="co-state" className={`field ${errOf("state") ? "field-error" : ""}`}
                          value={form.state} onChange={set("state")}>
                    <option value="">{t("checkout.selectState")}</option>
                    {STATES.map(([val, hiLabel]) => (
                      <option key={val} value={val}>{lang === "hi" ? hiLabel : val}</option>
                    ))}
                  </select>
                  {errOf("state") && <p className="mt-1.5 text-xs text-danger">{errOf("state")}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="label" htmlFor="co-note">{t("checkout.note")} ({t("common.optional")})</label>
                  <input id="co-note" className="field" value={form.customerNote} onChange={set("customerNote")}
                         placeholder={t("checkout.notePlaceholder")} />
                </div>
              </div>
            </section>

            {/* Payment */}
            <section className="card p-6 sm:p-7">
              <h2 className="mb-5 text-xl">{t("checkout.step4")}</h2>

              <div className="rounded-2xl border-2 border-gold bg-gold/5 p-5">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold text-navy-950">
                    <Banknote size={19} />
                  </span>
                  <div>
                    <p className="font-medium">{t("checkout.codTitle")}</p>
                    <p className="mt-0.5 text-sm text-fg-muted">
                      {t("checkout.codText")}
                    </p>
                    {codFee > 0 && (
                      <p className="mt-1.5 text-sm text-gold-deep">{t("checkout.codFee", { amount: inr(codFee) })}</p>
                    )}
                  </div>
                </div>
              </div>

              {!settings?.onlinePaymentEnabled && (
                <div className="mt-3 flex items-start gap-3 rounded-2xl border border-dashed border-fg/15 p-5 opacity-60">
                  <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink/8 text-fg-muted">
                    <CreditCard size={19} />
                  </span>
                  <div>
                    <p className="font-medium">{t("checkout.onlineTitle")}</p>
                    <p className="mt-0.5 text-sm text-fg-muted">{t("checkout.onlineSoon")}</p>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* ---------------- RIGHT: summary ---------------- */}
          <aside className="lg:sticky lg:top-24">
            <div className="card overflow-hidden">
              <div className="border-b border-fg/8 p-6">
                <h2 className="mb-5 text-lg">{t("checkout.summary")}</h2>

                <div className="flex gap-4">
                  {product.images?.[0] && (
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-navy-50 dark:bg-navy-100">
                      <img src={product.images[0].url} alt="" className="h-full w-full object-contain p-1.5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug">{product.name}</p>
                    {selected && <p className="text-sm text-fg-muted">{selected.label}</p>}
                    <p className="mt-1 text-sm text-fg-muted">{t("common.qty")}: {qty}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 border-b border-fg/8 p-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-fg-muted">{t("checkout.subtotal")}</span>
                  <span className="tabular-nums">{inr(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-fg-muted">{t("checkout.delivery")}</span>
                  <span className="tabular-nums">
                    {shipping === 0 ? <span className="text-success">{t("common.free")}</span> : inr(shipping)}
                  </span>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-fg-muted">{t("checkout.codCharge")}</span>
                    <span className="tabular-nums">{inr(codFee)}</span>
                  </div>
                )}
                {product.mrp > product.price && (
                  <div className="flex justify-between text-success">
                    <span>{t("checkout.youSave")}</span>
                    <span className="tabular-nums">{inr((product.mrp - product.price) * qty)}</span>
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="mb-5 flex items-baseline justify-between">
                  <span className="font-medium">{t("checkout.toPay")}</span>
                  <span className="font-display text-2xl font-semibold tabular-nums">{inr(total)}</span>
                </div>

                <button
                  type="submit"
                  disabled={busy || !product.inStock}
                  className="btn-gold hidden w-full text-base sm:inline-flex"
                >
                  {busy ? (
                    <><Loader2 size={18} className="animate-spin" /> {t("checkout.placing")}</>
                  ) : (
                    <><Lock size={16} /> {t("checkout.confirm")}</>
                  )}
                </button>

                <p className="mt-3 hidden text-center text-xs text-fg-muted/70 sm:block">
                  {t("checkout.noPayment")}
                </p>

                <div className="mt-6 space-y-2.5 border-t border-fg/8 pt-5 text-xs text-fg-muted">
                  <p className="flex items-center gap-2"><Truck size={14} className="text-gold-ui" /> {t("checkout.deliveryDays")}</p>
                  <p className="flex items-center gap-2"><ShieldCheck size={14} className="text-gold-ui" /> {t("checkout.warrantyLine", { n: product.warrantyMonths })}</p>
                  <p className="flex items-center gap-2"><Banknote size={14} className="text-gold-ui" /> {t("checkout.returnLine", { n: product.returnDays })}</p>
                </div>
              </div>
            </div>

            {settings?.phone && (
              <p className="mt-5 text-center text-sm text-fg-muted">
                {t("checkout.troubleTitle")} <br className="sm:hidden" />
                <a href={`tel:${settings.phone}`} className="font-medium text-gold-deep underline underline-offset-4">
                  {t("checkout.troubleCall", { phone: settings.phone })}
                </a>
              </p>
            )}
          </aside>

          {/* ---- Mobile: hamesha dikhne wala confirm bar ----
               Mobile par summary poore form ke baad aati hai, isliye submit
               button neeche chhup jaata tha. Ab wo hamesha haath ke paas hai. */}
          <div
            className="fixed inset-x-0 bottom-0 z-40 border-t border-fg/10 bg-bg/95 px-4 py-3 backdrop-blur-xl sm:hidden"
            style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 shrink-0">
                <p className="text-[11px] leading-none text-fg-muted">{t("checkout.toPay")}</p>
                <p className="font-display text-xl font-semibold leading-tight tabular-nums">
                  {inr(total)}
                </p>
              </div>
              <button
                type="submit"
                disabled={busy || !product.inStock}
                className="btn-gold !min-h-12 flex-1 text-sm"
              >
                {busy ? (
                  <><Loader2 size={17} className="animate-spin" /> {t("checkout.placing")}</>
                ) : (
                  <><Lock size={15} /> {t("checkout.confirm")}</>
                )}
              </button>
            </div>
            <p className="mt-1.5 text-center text-[11px] text-fg-muted/70">
              {t("checkout.noPayment")}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
