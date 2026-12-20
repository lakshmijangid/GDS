import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, LogIn, Eye, EyeOff } from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuth";
import ThemeToggle from "../../components/ThemeToggle";
import LanguageToggle from "../../components/LanguageToggle";
import { useLang } from "../../context/LanguageContext";

export default function AdminLogin() {
  const { admin, login, checking } = useAdminAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink">
        <Loader2 size={26} className="animate-spin text-gold-ui" />
      </div>
    );
  }
  if (admin) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-ink px-5 py-16">
      <div className="pointer-events-none absolute inset-0 glow-gold opacity-25" />
      <div className="pointer-events-none absolute inset-0 grain" />

      <div className="absolute right-5 top-5 z-10 flex items-center gap-2">
        <LanguageToggle tone="dark" compact />
        <ThemeToggle tone="dark" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-sm"
      >
        <div className="mb-8 text-center">
          <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-on-ink text-fg">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M8 4h4a4 4 0 0 1 4 4v12" />
              <circle cx="16" cy="6" r="1.4" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <h1 className="text-2xl text-on-ink">{t("admin.panel")}</h1>
          <p className="mt-1.5 text-sm text-on-ink/50">Gajju Digital Stick</p>
        </div>

        <form onSubmit={submit} className="rounded-3xl border border-on-ink/10 bg-on-ink/5 p-7 backdrop-blur-xl">
          <div>
            <label className="mb-2 block text-sm font-medium text-on-ink/70" htmlFor="ad-email">{t("admin.email")}</label>
            <input
              id="ad-email" type="email" autoComplete="username" required
              value={form.email}
              onChange={(e) => { setForm((f) => ({ ...f, email: e.target.value })); setError(""); }}
              className="w-full rounded-2xl border border-on-ink/15 bg-ink/40 px-4 py-3.5 text-on-ink outline-none transition-all placeholder:text-on-ink/25 focus:border-gold focus:ring-4 focus:ring-gold/15"
              placeholder="admin@gajjudigitalstick.com"
            />
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-on-ink/70" htmlFor="ad-pass">{t("admin.password")}</label>
            <div className="relative">
              <input
                id="ad-pass" type={show ? "text" : "password"} autoComplete="current-password" required
                value={form.password}
                onChange={(e) => { setForm((f) => ({ ...f, password: e.target.value })); setError(""); }}
                className="w-full rounded-2xl border border-on-ink/15 bg-ink/40 px-4 py-3.5 pr-12 text-on-ink outline-none transition-all placeholder:text-on-ink/25 focus:border-gold focus:ring-4 focus:ring-gold/15"
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShow((v) => !v)}
                      aria-label={show ? t("admin.hidePassword") : t("admin.showPassword")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-on-ink/40 transition-colors hover:text-on-ink">
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-xl bg-danger/15 px-4 py-2.5 text-sm text-danger"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit" disabled={busy}
            className="mt-6 flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-gold-ui py-3.5 font-semibold text-navy-950 transition-all hover:bg-gold-light disabled:opacity-50"
          >
            {busy ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={17} />}
            {busy ? t("admin.loggingIn") : t("admin.login")}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-on-ink/30">
          {t("admin.staffOnly")}
        </p>
      </motion.div>
    </div>
  );
}
