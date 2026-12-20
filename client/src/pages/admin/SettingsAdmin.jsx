import { useEffect, useState } from "react";
import { Save, Loader2, KeyRound, CreditCard } from "lucide-react";
import { api } from "../../lib/api";
import { PageHead, Panel, Spinner } from "../../components/admin/ui";
import { useToast } from "../../components/Toast";
import { useLang } from "../../context/LanguageContext";

export default function SettingsAdmin() {
  const toast = useToast();
  const { t } = useLang();
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.settings().then((r) => setS(r.settings)).catch((e) => toast.error(e.message));
  }, []); // eslint-disable-line

  if (!s) return <Spinner />;

  const set = (k) => (e) => setS((x) => ({ ...x, [k]: e.target.value }));
  const setNum = (k) => (e) => setS((x) => ({ ...x, [k]: Number(e.target.value) }));
  const setSocial = (k) => (e) =>
    setS((x) => ({ ...x, socials: { ...x.socials, [k]: e.target.value } }));

  const save = async () => {
    setBusy(true);
    try {
      const payload = {
        ...s,
        servicePincodes: Array.isArray(s.servicePincodes)
          ? s.servicePincodes
          : String(s.servicePincodes).split(",").map((x) => x.trim()).filter(Boolean),
        nonServiceablePincodes: Array.isArray(s.nonServiceablePincodes)
          ? s.nonServiceablePincodes
          : String(s.nonServiceablePincodes).split(",").map((x) => x.trim()).filter(Boolean),
      };
      const res = await api.saveSettings(payload);
      setS(res.settings);
      toast.success(t("admin.settings.saved"));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead
        title={t("admin.settings.title")}
        subtitle={t("admin.settings.subtitle")}
        action={
          <button onClick={save} disabled={busy} className="btn-primary !min-h-11 text-sm">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save karein
          </button>
        }
      />

      <div className="space-y-5">
        <Panel title={t("admin.settings.brand")}>
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div>
              <label className="label">{t("admin.settings.brandName")}</label>
              <input className="field" value={s.brandName} onChange={set("brandName")} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">{t("admin.settings.announcement")}</label>
              <input className="field" value={s.announcement || ""} onChange={set("announcement")}
                     placeholder={t("admin.settings.announcementPlaceholder")} />
              <p className="mt-1.5 text-xs text-fg-muted">{t("admin.settings.announcementHelp")}</p>
            </div>
            <div className="sm:col-span-2">
              <label className="label">{t("admin.settings.announcementHi")}</label>
              <input className="field" value={s.announcementHi || ""} onChange={set("announcementHi")}
                     placeholder="जैसे: दीवाली ऑफ़र — 20% छूट" />
            </div>
          </div>
        </Panel>

        <Panel title={t("admin.settings.contact")}>
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div>
              <label className="label">{t("admin.settings.phone")}</label>
              <input className="field" value={s.phone || ""} onChange={set("phone")} placeholder="9999999999" />
            </div>
            <div>
              <label className="label">{t("admin.settings.whatsapp")}</label>
              <input className="field" value={s.whatsapp || ""} onChange={set("whatsapp")} placeholder="9999999999" />
              <p className="mt-1.5 text-xs text-fg-muted">{t("admin.settings.whatsappHelp")}</p>
            </div>
            <div>
              <label className="label">{t("admin.settings.email")}</label>
              <input className="field" value={s.email || ""} onChange={set("email")} />
            </div>
            <div>
              <label className="label">{t("admin.settings.addressFooter")}</label>
              <input className="field" value={s.addressText || ""} onChange={set("addressText")} />
            </div>
            <div>
              <label className="label">{t("admin.settings.instagram")}</label>
              <input className="field" value={s.socials?.instagram || ""} onChange={setSocial("instagram")} />
            </div>
            <div>
              <label className="label">{t("admin.settings.facebook")}</label>
              <input className="field" value={s.socials?.facebook || ""} onChange={setSocial("facebook")} />
            </div>
            <div>
              <label className="label">{t("admin.settings.youtube")}</label>
              <input className="field" value={s.socials?.youtube || ""} onChange={setSocial("youtube")} />
            </div>
          </div>
        </Panel>

        <Panel title={t("admin.settings.deliveryCharges")}>
          <div className="grid gap-4 p-5 sm:grid-cols-3">
            <div>
              <label className="label">{t("admin.settings.shippingFee")} (₹)</label>
              <input type="number" className="field" value={s.shippingFee} onChange={setNum("shippingFee")} />
              <p className="mt-1.5 text-xs text-fg-muted">{t("admin.settings.shippingHelp")}</p>
            </div>
            <div>
              <label className="label">{t("admin.settings.freeAbove")} (₹)</label>
              <input type="number" className="field" value={s.freeShippingAbove} onChange={setNum("freeShippingAbove")} />
              <p className="mt-1.5 text-xs text-fg-muted">{t("admin.settings.freeAboveHelp")}</p>
            </div>
            <div>
              <label className="label">{t("admin.settings.codFee")} (₹)</label>
              <input type="number" className="field" value={s.codExtraFee} onChange={setNum("codExtraFee")} />
            </div>

            <div className="sm:col-span-3">
              <label className="label">{t("admin.settings.onlyPincodes")}</label>
              <textarea className="field min-h-20 resize-y font-mono text-sm"
                        value={Array.isArray(s.servicePincodes) ? s.servicePincodes.join(", ") : s.servicePincodes || ""}
                        onChange={(e) => setS((x) => ({ ...x, servicePincodes: e.target.value }))}
                        placeholder="302001, 110001, 400001" />
              <p className="mt-1.5 text-xs text-fg-muted">
                {t("admin.settings.onlyPincodesHelp")}
              </p>
            </div>

            <div className="sm:col-span-3">
              <label className="label">{t("admin.settings.blockedPincodes")}</label>
              <textarea className="field min-h-16 resize-y font-mono text-sm"
                        value={Array.isArray(s.nonServiceablePincodes) ? s.nonServiceablePincodes.join(", ") : s.nonServiceablePincodes || ""}
                        onChange={(e) => setS((x) => ({ ...x, nonServiceablePincodes: e.target.value }))}
                        placeholder="190001, 744101" />
              <p className="mt-1.5 text-xs text-fg-muted">{t("admin.settings.blockedHelp")}</p>
            </div>
          </div>
        </Panel>

        <Panel title={t("admin.settings.payment")}>
          <div className="p-5">
            <div className="flex items-start gap-3.5 rounded-2xl border border-gold/30 bg-gold/5 p-5">
              <CreditCard size={20} className="mt-0.5 shrink-0 text-gold-deep" />
              <div>
                <p className="font-medium">{t("admin.settings.codOnlyTitle")}</p>
                <p className="mt-1 text-sm text-fg-muted">
                  {t("admin.settings.codOnlyText")}
                </p>
              </div>
            </div>
          </div>
        </Panel>

        <ChangePassword />

        <div className="sticky bottom-4 z-10">
          <button onClick={save} disabled={busy} className="btn-primary w-full shadow-xl">
            {busy ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {t("admin.settings.saveSettings")}
          </button>
        </div>
      </div>
    </>
  );
}

function ChangePassword() {
  const toast = useToast();
  const { t } = useLang();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return toast.error(t("admin.settings.passwordMismatch"));
    if (form.newPassword.length < 8) return toast.error(t("admin.settings.passwordShort"));

    setBusy(true);
    try {
      await api.changePassword(form.currentPassword, form.newPassword);
      toast.success(t("admin.settings.passwordChanged"));
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title={t("admin.settings.changePassword")}>
      <form onSubmit={submit} className="grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <label className="label">{t("admin.settings.currentPassword")}</label>
          <input type="password" className="field" value={form.currentPassword} required
                 onChange={(e) => setForm((f) => ({ ...f, currentPassword: e.target.value }))} />
        </div>
        <div>
          <label className="label">{t("admin.settings.newPassword")}</label>
          <input type="password" className="field" value={form.newPassword} required
                 onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))} />
        </div>
        <div>
          <label className="label">{t("admin.settings.confirmPassword")}</label>
          <input type="password" className="field" value={form.confirm} required
                 onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))} />
        </div>
        <div className="sm:col-span-3">
          <button type="submit" disabled={busy} className="btn-outline">
            {busy ? <Loader2 size={17} className="animate-spin" /> : <KeyRound size={17} />}
            {t("admin.settings.changeBtn")}
          </button>
        </div>
      </form>
    </Panel>
  );
}
