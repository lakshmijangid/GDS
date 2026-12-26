import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud, Loader2, Trash2, ArrowUp, ArrowDown, Star,
  Link2, Cloud, AlertTriangle, ImageOff, Check,
} from "lucide-react";
import { api } from "../../lib/api";
import { useToast } from "../Toast";
import { useLang } from "../../context/LanguageContext";

const MAX_MB = 8;

/**
 * Cloudinary uploader — admin panel ke liye.
 *
 * value: [{ url, alt, altHi, publicId, width, height }]
 * Drag-drop, progress, reorder, cover, alt text aur delete — sab yahin.
 * Cloudinary set na ho to sirf link daalne wala rasta khula rehta hai.
 */
export default function ImageUploader({ value = [], onChange, max = 8, folder }) {
  const { t } = useLang();
  const toast = useToast();
  const fileRef = useRef(null);

  const [ready, setReady] = useState(null);   // null = pata nahi
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [linkMode, setLinkMode] = useState(false);
  const [link, setLink] = useState("");

  useEffect(() => {
    let alive = true;
    api.uploadsReady()
      .then((r) => alive && setReady(!!r.ready))
      .catch(() => alive && setReady(false));
    return () => { alive = false; };
  }, []);

  const room = max - value.length;

  async function send(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    if (room <= 0) return toast.error(t("upload.full"));

    const tooBig = files.find((f) => f.size > MAX_MB * 1024 * 1024);
    if (tooBig) return toast.error(t("upload.hint", { mb: MAX_MB }));

    setBusy(true);
    setProgress(1);
    try {
      const res = await api.uploadImages(files.slice(0, room), {
        folder,
        onProgress: (p) => setProgress(Math.max(1, p)),
      });
      const added = (res.images || []).map((i) => ({ ...i, alt: "", altHi: "" }));
      onChange([...value, ...added].slice(0, max));
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message || t("upload.failed"));
    } finally {
      setBusy(false);
      setProgress(0);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const patch = (i, next) => onChange(value.map((img, j) => (j === i ? { ...img, ...next } : img)));

  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const makeCover = (i) => {
    if (i === 0) return;
    const next = [...value];
    const [img] = next.splice(i, 1);
    onChange([img, ...next]);
  };

  async function remove(i) {
    const img = value[i];
    if (!window.confirm(t("upload.deleteConfirm"))) return;
    onChange(value.filter((_, j) => j !== i));
    if (img.publicId) {
      try { await api.deleteUpload(img.publicId); }
      catch { /* DB se hat gayi, Cloudinary baad mein saaf kar lenge */ }
    }
  }

  const addLink = () => {
    const url = link.trim();
    if (!url) return;
    onChange([...value, { url, alt: "", altHi: "", publicId: "" }].slice(0, max));
    setLink("");
    setLinkMode(false);
  };

  return (
    <div className="space-y-4">
      {/* ---------- drop zone ---------- */}
      {ready === false ? (
        <div className="flex gap-3 rounded-2xl border border-gold/30 bg-gold/8 px-4 py-3.5">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-gold-deep" />
          <div>
            <p className="text-sm font-medium">{t("upload.notConfigured")}</p>
            <p className="mt-0.5 text-xs text-fg-muted">{t("upload.notConfiguredHelp")}</p>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); send(e.dataTransfer.files); }}
          onClick={() => room > 0 && !busy && fileRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
          className={`relative cursor-pointer rounded-2xl border-2 border-dashed px-5 py-8 text-center
                      transition-all duration-300 ${
                        drag
                          ? "border-gold bg-gold/8 scale-[1.01]"
                          : "border-fg/15 bg-surface/40 hover:border-gold/45 hover:bg-surface"
                      } ${room <= 0 || busy ? "pointer-events-none opacity-60" : ""}`}
        >
          {busy ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={24} className="animate-spin text-gold-ui" />
              <p className="text-sm font-medium">{t("upload.uploading")}</p>
              <div className="h-1.5 w-48 overflow-hidden rounded-full bg-fg/10">
                <motion.div
                  className="h-full rounded-full bg-gold"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.25 }}
                />
              </div>
              <p className="text-xs tabular-nums text-fg-muted">{progress}%</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/12 text-gold-deep">
                <UploadCloud size={22} />
              </span>
              <p className="mt-1 text-sm font-medium">{t("upload.drop")}</p>
              <p className="text-xs text-fg-muted">
                {t("upload.or")} <span className="text-gold-deep underline underline-offset-2">{t("upload.browse")}</span>
              </p>
              <p className="mt-1 text-[11px] text-fg-muted/70">{t("upload.hint", { mb: MAX_MB })}</p>
            </div>
          )}
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(e) => send(e.target.files)}
      />

      {/* ---------- count + link mode ---------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-fg-muted">{t("upload.count", { n: value.length, max })}</p>
        {linkMode ? (
          <div className="flex w-full gap-2 sm:w-auto">
            <input
              className="field !min-h-10 !py-1.5 text-sm"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLink())}
              placeholder={t("upload.linkPlaceholder")}
              autoFocus
            />
            <button
              type="button"
              onClick={addLink}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-on-ink"
              aria-label={t("common.add")}
            >
              <Check size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setLinkMode(true)}
            className="inline-flex items-center gap-1.5 text-xs text-fg-muted underline-offset-2 hover:text-fg hover:underline"
          >
            <Link2 size={13} /> {t("upload.addLink")}
          </button>
        )}
      </div>

      {/* ---------- grid ---------- */}
      {value.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface/50 px-5 py-8 text-center">
          <ImageOff size={20} className="text-fg-muted/40" />
          <p className="text-sm text-fg-muted">{t("admin.product.photos")}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {value.map((img, i) => (
              <motion.li
                key={img.publicId || img.url || i}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="flex gap-3 rounded-2xl border border-fg/8 bg-surface/40 p-3"
              >
                {/* thumb */}
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-navy-50 ring-1 ring-fg/8 dark:bg-navy-100">
                  {img.url ? (
                    <img src={img.url} alt="" className="h-full w-full object-contain p-1" />
                  ) : (
                    <span className="grid h-full place-items-center text-fg-muted/40"><ImageOff size={18} /></span>
                  )}
                  {i === 0 && (
                    <span className="absolute inset-x-0 bottom-0 bg-gold/90 py-0.5 text-center text-[10px] font-semibold text-navy-950">
                      {t("upload.cover")}
                    </span>
                  )}
                </div>

                {/* fields */}
                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    className="field !min-h-10 !py-1.5 text-sm"
                    value={img.alt || ""}
                    onChange={(e) => patch(i, { alt: e.target.value })}
                    placeholder={t("upload.altLabel")}
                    maxLength={160}
                  />
                  <input
                    className="field !min-h-10 !py-1.5 text-sm"
                    value={img.altHi || ""}
                    onChange={(e) => patch(i, { altHi: e.target.value })}
                    placeholder={`${t("upload.altLabel")} — हिंदी`}
                    maxLength={160}
                  />
                  <p className="flex items-center gap-1.5 text-[11px] text-fg-muted/60">
                    {img.publicId ? (
                      <><Cloud size={11} className="text-gold-ui" /> {t("upload.onCloud")}</>
                    ) : (
                      <><Link2 size={11} /> {t("upload.linked")}</>
                    )}
                    {img.width > 0 && <span className="tabular-nums">· {img.width}×{img.height}</span>}
                  </p>
                </div>

                {/* actions */}
                <div className="flex shrink-0 flex-col gap-1">
                  <IconBtn onClick={() => makeCover(i)} disabled={i === 0} label={t("upload.setCover")}>
                    <Star size={14} className={i === 0 ? "fill-gold-ui text-gold-ui" : ""} />
                  </IconBtn>
                  <IconBtn onClick={() => move(i, -1)} disabled={i === 0} label={t("upload.moveUp")}>
                    <ArrowUp size={14} />
                  </IconBtn>
                  <IconBtn onClick={() => move(i, 1)} disabled={i === value.length - 1} label={t("upload.moveDown")}>
                    <ArrowDown size={14} />
                  </IconBtn>
                  <IconBtn onClick={() => remove(i)} label={t("common.remove")} danger>
                    <Trash2 size={14} />
                  </IconBtn>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

function IconBtn({ children, onClick, disabled, label, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid h-8 w-8 place-items-center rounded-lg border border-fg/12 text-fg-muted
                  transition-colors disabled:opacity-30 ${
                    danger ? "hover:border-danger hover:text-danger" : "hover:border-fg/35 hover:text-fg"
                  }`}
    >
      {children}
    </button>
  );
}
