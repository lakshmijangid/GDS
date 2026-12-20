import { useEffect, useState } from "react";
import { Plus, Trash2, Save, Loader2, Languages } from "lucide-react";
import { api, inr } from "../../lib/api";
import { PageHead, Panel, Spinner } from "../../components/admin/ui";
import { useToast } from "../../components/Toast";
import { useLang } from "../../context/LanguageContext";

export default function ProductEditor() {
  const toast = useToast();
  const { t } = useLang();
  const [p, setP] = useState(null);
  const [busy, setBusy] = useState(false);
  // "en" = angrezi content, "hi" = hindi content
  const [tab, setTab] = useState("en");

  useEffect(() => {
    api.adminProduct().then((r) => setP(r.product)).catch((e) => toast.error(e.message));
  }, []); // eslint-disable-line

  if (!p) return <Spinner />;

  const hindi = tab === "hi";

  /* English fields seedhe product par, Hindi fields product.hi par jaate hain */
  const val = (k, fallback) => (hindi ? p.hi?.[k] ?? fallback : p[k]);

  const set = (k, v) =>
    setP((x) => (hindi ? { ...x, hi: { ...(x.hi || {}), [k]: v } } : { ...x, [k]: v }));

  const setPlain = (k, v) => setP((x) => ({ ...x, [k]: v }));

  const listOf = (k) => (hindi ? p.hi?.[k] || [] : p[k] || []);

  const setList = (k, i, v) =>
    set(k, listOf(k).map((it, j) => (j === i ? v : it)));

  const addTo = (k, item) => set(k, [...listOf(k), item]);

  const removeFrom = (k, i) => set(k, listOf(k).filter((_, j) => j !== i));

  const save = async () => {
    setBusy(true);
    try {
      const res = await api.saveProduct(p._id, p);
      setP(res.product);
      toast.success(t("admin.product.saved"));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const totalStock = (p.variants || []).reduce((s, v) => s + (Number(v.stock) || 0), 0);

  return (
    <>
      <PageHead
        title={t("admin.product.title")}
        subtitle={t("admin.product.totalStock", { n: totalStock })}
        action={
          <button onClick={save} disabled={busy} className="btn-primary !min-h-11 text-sm">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {t("common.save")}
          </button>
        }
      />

      {/* ---- Bhasha tabs: content do bhashaon mein ---- */}
      <div className="mb-5">
        <div className="inline-flex rounded-full border border-fg/12 bg-elevated p-1">
          {[
            { k: "en", label: t("admin.product.englishTab") },
            { k: "hi", label: t("admin.product.hindiTab") },
          ].map((o) => (
            <button
              key={o.k}
              onClick={() => setTab(o.k)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-all duration-300 ${
                tab === o.k
                  ? "bg-ink font-medium text-on-ink"
                  : "text-fg-muted hover:text-fg"
              }`}
            >
              <Languages size={15} /> {o.label}
            </button>
          ))}
        </div>
        {hindi && (
          <p className="mt-3 rounded-xl border border-gold/25 bg-gold/8 px-4 py-3 text-xs leading-relaxed text-fg-muted">
            {t("admin.product.hindiHelp")}
          </p>
        )}
      </div>

      <div className="space-y-5">
        {/* Basic */}
        <Panel title={t("admin.product.basic")}>
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">{t("admin.product.name")}</label>
              <input className="field" value={val("name", "")} onChange={(e) => set("name", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">{t("admin.product.tagline")}</label>
              <input className="field" value={val("tagline", "") || ""} onChange={(e) => set("tagline", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">{t("admin.product.shortDesc")}</label>
              <textarea className="field min-h-24 resize-y" value={val("shortDescription", "") || ""}
                        onChange={(e) => set("shortDescription", e.target.value)} />
            </div>

            {!hindi && (
              <>
                <div>
                  <label className="label">{t("admin.product.price")} (₹)</label>
                  <input type="number" className="field" value={p.price} onChange={(e) => setPlain("price", Number(e.target.value))} />
                </div>
                <div>
                  <label className="label">{t("admin.product.mrp")} (₹)</label>
                  <input type="number" className="field" value={p.mrp || 0} onChange={(e) => setPlain("mrp", Number(e.target.value))} />
                  {p.mrp > p.price && (
                    <p className="mt-1.5 text-xs text-gold-deep">
                      {t("admin.product.discountShown", { n: Math.round(((p.mrp - p.price) / p.mrp) * 100) })}
                    </p>
                  )}
                </div>
                <div>
                  <label className="label">{t("admin.product.warrantyMonths")}</label>
                  <input type="number" className="field" value={p.warrantyMonths} onChange={(e) => setPlain("warrantyMonths", Number(e.target.value))} />
                </div>
                <div>
                  <label className="label">{t("admin.product.returnDays")}</label>
                  <input type="number" className="field" value={p.returnDays} onChange={(e) => setPlain("returnDays", Number(e.target.value))} />
                </div>

                <div className="flex flex-wrap gap-5 sm:col-span-2">
                  <Toggle label={t("admin.product.liveOnSite")} checked={p.isActive} onChange={(v) => setPlain("isActive", v)} />
                  <Toggle label={t("admin.product.inStock")} checked={p.inStock} onChange={(v) => setPlain("inStock", v)} />
                </div>
              </>
            )}
          </div>
        </Panel>

        {/* Variants / stock */}
        <Panel
          title={t("admin.product.variants")}
          action={
            <button onClick={() => setPlain("variants", [...(p.variants || []), { label: "", labelHi: "", sku: "", note: "", noteHi: "", priceDiff: 0, stock: 0 }])}
                    className="flex items-center gap-1.5 text-sm text-gold-deep hover:underline">
              <Plus size={15} /> {t("admin.product.newVariant")}
            </button>
          }
        >
          <div className="space-y-3 p-5">
            {(p.variants || []).map((v, i) => {
              const setV = (patch) =>
                setPlain("variants", p.variants.map((it, j) => (j === i ? { ...it, ...patch } : it)));
              return (
              <div key={i} className="grid gap-3 rounded-2xl border border-fg/8 bg-surface/40 p-4 sm:grid-cols-[1.3fr_1fr_0.7fr_0.7fr_auto]">
                <div>
                  <label className="label !text-xs">{t("admin.product.vName")}</label>
                  <input className="field !min-h-11 !py-2"
                         value={(hindi ? v.labelHi : v.label) || ""}
                         onChange={(e) => setV(hindi ? { labelHi: e.target.value } : { label: e.target.value })}
                         placeholder={hindi ? "क्लासिक ब्लैक" : "Classic Black"} />
                </div>
                <div>
                  <label className="label !text-xs">{t("admin.product.vNote")}</label>
                  <input className="field !min-h-11 !py-2"
                         value={(hindi ? v.noteHi : v.note) || ""}
                         onChange={(e) => setV(hindi ? { noteHi: e.target.value } : { note: e.target.value })} />
                </div>
                <div>
                  <label className="label !text-xs">+₹</label>
                  <input type="number" className="field !min-h-11 !py-2" value={v.priceDiff || 0} disabled={hindi}
                         onChange={(e) => setV({ priceDiff: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="label !text-xs">{t("admin.product.vStock")}</label>
                  <input type="number" min="0" className="field !min-h-11 !py-2" value={v.stock || 0} disabled={hindi}
                         onChange={(e) => setV({ stock: Number(e.target.value) })} />
                </div>
                <div className="flex items-end">
                  <button onClick={() => setPlain("variants", p.variants.filter((_, j) => j !== i))}
                          aria-label={t("common.remove")} disabled={hindi}
                          className="grid h-11 w-11 place-items-center rounded-xl border border-fg/12 text-fg-muted transition-colors hover:border-danger hover:text-danger disabled:opacity-40">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              );
            })}
            {!p.variants?.length && (
              <p className="py-6 text-center text-sm text-fg-muted">{t("admin.product.noVariants")}</p>
            )}
          </div>
        </Panel>

        {/* Images */}
        {!hindi && <Panel
          title={t("admin.product.photos")}
          action={
            <button onClick={() => setPlain("images", [...(p.images || []), { url: "", alt: "" }])}
                    className="flex items-center gap-1.5 text-sm text-gold-deep hover:underline">
              <Plus size={15} /> {t("admin.product.addPhoto")}
            </button>
          }
        >
          <div className="space-y-3 p-5">
            <p className="rounded-xl bg-surface px-4 py-3 text-xs leading-relaxed text-fg-muted">
              {t("admin.product.photoHelp", {
                folder: "client/public/images/",
                path: "/images/photo.jpg",
              })}
            </p>
            {(p.images || []).map((img, i) => (
              <div key={i} className="flex gap-3 rounded-2xl border border-fg/8 bg-surface/40 p-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-navy-50 dark:bg-navy-100">
                  {img.url && <img src={img.url} alt="" className="h-full w-full object-contain p-1" />}
                </div>
                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                  <input className="field !min-h-11 !py-2" value={img.url} placeholder="/images/product-1.jpg"
                         onChange={(e) => setPlain("images", p.images.map((it, j) => j === i ? { ...it, url: e.target.value } : it))} />
                  <input className="field !min-h-11 !py-2" value={img.alt || ""} placeholder={t("admin.product.photoAlt")}
                         onChange={(e) => setPlain("images", p.images.map((it, j) => j === i ? { ...it, alt: e.target.value } : it))} />
                </div>
                <button onClick={() => setPlain("images", p.images.filter((_, j) => j !== i))} aria-label={t("common.remove")}
                        className="grid h-11 w-11 shrink-0 place-items-center self-center rounded-xl border border-fg/12 text-fg-muted transition-colors hover:border-danger hover:text-danger">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </Panel>}

        {/* Highlights */}
        <ListEditor
          title={t("admin.product.highlights")}
          items={listOf("highlights")}
          onAdd={() => addTo("highlights", "")}
          onChange={(i, v) => setList("highlights", i, v)}
          onRemove={(i) => removeFrom("highlights", i)}
          placeholder={t("admin.product.highlightPlaceholder")}
        />

        {/* Description paragraphs */}
        <ListEditor
          title={t("admin.product.descParas")}
          items={listOf("description")}
          onAdd={() => addTo("description", "")}
          onChange={(i, v) => setList("description", i, v)}
          onRemove={(i) => removeFrom("description", i)}
          multiline
          placeholder={t("admin.product.descPlaceholder")}
        />

        {/* Features */}
        <Panel
          title={t("admin.product.featureCards")}
          action={
            <button onClick={() => addTo("features", { icon: "shield", title: "", text: "" })}
                    className="flex items-center gap-1.5 text-sm text-gold-deep hover:underline">
              <Plus size={15} /> {t("admin.product.addFeature")}
            </button>
          }
        >
          <div className="space-y-3 p-5">
            {listOf("features").map((f, i) => (
              <div key={i} className="rounded-2xl border border-fg/8 bg-surface/40 p-4">
                <div className="grid gap-3 sm:grid-cols-[0.6fr_1.4fr]">
                  <div>
                    <label className="label !text-xs">{t("admin.product.icon")}</label>
                    <select className="field !min-h-11 !py-2" value={f.icon || "shield"}
                            onChange={(e) => setList("features", i, { ...f, icon: e.target.value })}>
                      {["seat","light","reflective","speaker","charging","aluminium","portable","mobility","flashlight","shield","ruler","battery"].map((ic) => (
                        <option key={ic} value={ic}>{ic}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label !text-xs">{t("admin.product.fTitle")}</label>
                    <input className="field !min-h-11 !py-2" value={f.title}
                           onChange={(e) => setList("features", i, { ...f, title: e.target.value })} />
                  </div>
                </div>
                <div className="mt-3">
                  <label className="label !text-xs">{t("admin.product.fText")}</label>
                  <textarea className="field min-h-20 resize-y" value={f.text}
                            onChange={(e) => setList("features", i, { ...f, text: e.target.value })} />
                </div>
                <button onClick={() => removeFrom("features", i)}
                        className="mt-3 flex items-center gap-1.5 text-xs text-danger hover:underline">
                  <Trash2 size={13} /> {t("common.remove")}
                </button>
              </div>
            ))}
          </div>
        </Panel>

        {/* Specs */}
        <Panel
          title={t("admin.product.specs")}
          action={
            <button onClick={() => addTo("specs", { label: "", value: "" })}
                    className="flex items-center gap-1.5 text-sm text-gold-deep hover:underline">
              <Plus size={15} /> {t("admin.product.addSpec")}
            </button>
          }
        >
          <div className="space-y-2.5 p-5">
            {listOf("specs").map((s, i) => (
              <div key={i} className="flex gap-2.5">
                <input className="field !min-h-11 flex-1 !py-2" value={s.label} placeholder={t("admin.product.label")}
                       onChange={(e) => setList("specs", i, { ...s, label: e.target.value })} />
                <input className="field !min-h-11 flex-1 !py-2" value={s.value} placeholder={t("admin.product.value")}
                       onChange={(e) => setList("specs", i, { ...s, value: e.target.value })} />
                <button onClick={() => removeFrom("specs", i)} aria-label={t("common.remove")}
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-fg/12 text-fg-muted transition-colors hover:border-danger hover:text-danger">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </Panel>

        {/* FAQs */}
        <Panel
          title={t("admin.product.faqs")}
          action={
            <button onClick={() => addTo("faqs", { q: "", a: "" })}
                    className="flex items-center gap-1.5 text-sm text-gold-deep hover:underline">
              <Plus size={15} /> {t("admin.product.addFaq")}
            </button>
          }
        >
          <div className="space-y-3 p-5">
            {listOf("faqs").map((f, i) => (
              <div key={i} className="rounded-2xl border border-fg/8 bg-surface/40 p-4">
                <input className="field !min-h-11 !py-2 font-medium" value={f.q} placeholder={t("admin.product.question")}
                       onChange={(e) => setList("faqs", i, { ...f, q: e.target.value })} />
                <textarea className="field mt-2.5 min-h-20 resize-y" value={f.a} placeholder={t("admin.product.answer")}
                          onChange={(e) => setList("faqs", i, { ...f, a: e.target.value })} />
                <button onClick={() => removeFrom("faqs", i)}
                        className="mt-3 flex items-center gap-1.5 text-xs text-danger hover:underline">
                  <Trash2 size={13} /> {t("common.remove")}
                </button>
              </div>
            ))}
          </div>
        </Panel>

        <div className="sticky bottom-4 z-10">
          <button onClick={save} disabled={busy} className="btn-primary w-full shadow-xl">
            {busy ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {busy ? t("common.saving") : t("admin.product.saveAll")}
          </button>
        </div>
      </div>
    </>
  );
}

function ListEditor({ title, items, onAdd, onChange, onRemove, multiline, placeholder }) {
  const { t } = useLang();
  const addLabel = t("common.add");
  const emptyLabel = t("admin.product.empty");
  const removeLabel = t("common.remove");
  return (
    <Panel
      title={title}
      action={
        <button onClick={onAdd} className="flex items-center gap-1.5 text-sm text-gold-deep hover:underline">
          <Plus size={15} /> {addLabel}
        </button>
      }
    >
      <div className="space-y-2.5 p-5">
        {items.map((it, i) => (
          <div key={i} className="flex gap-2.5">
            {multiline ? (
              <textarea className="field min-h-20 flex-1 resize-y" value={it} placeholder={placeholder}
                        onChange={(e) => onChange(i, e.target.value)} />
            ) : (
              <input className="field !min-h-11 flex-1 !py-2" value={it} placeholder={placeholder}
                     onChange={(e) => onChange(i, e.target.value)} />
            )}
            <button onClick={() => onRemove(i)} aria-label={removeLabel}
                    className="grid h-11 w-11 shrink-0 place-items-center self-start rounded-xl border border-fg/12 text-fg-muted transition-colors hover:border-danger hover:text-danger">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        {!items.length && <p className="py-4 text-center text-sm text-fg-muted">{emptyLabel}</p>}
      </div>
    </Panel>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ${
          checked ? "bg-gold" : "bg-ink/20"
        }`}
      >
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-elevated shadow transition-all duration-300 ${
          checked ? "left-6" : "left-1"
        }`} />
      </button>
      <span className="text-sm font-medium">{label}</span>
    </label>
  );
}
