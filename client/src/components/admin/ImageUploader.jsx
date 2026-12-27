import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud, Loader2, Trash2, ArrowUp, ArrowDown, Star,
  Link2, Cloud, AlertTriangle, ImageOff, Check, Plus,
  RefreshCw, X,
} from "lucide-react";
import { api } from "../../lib/api";
import { useToast } from "../Toast";
import { useLang } from "../../context/LanguageContext";

const MAX_MB = 8;

/**
 * Admin panel ka photo manager.
 *
 * value: [{ url, alt, altHi, publicId, width, height }]
 *
 * Har photo apna ek card hai, apne buttons ke saath — badlo, hatao,
 * mukhya banao, upar-neeche karo. Nayi photo jodne ka button alag hai,
 * taaki "jodna" aur "badalna" kabhi aapas mein na uljhein.
 *
 * Badalne par purani photo tabhi hatti hai jab nayi chadh chuki ho,
 * warna gadbad hone par gallery khaali reh jaati.
 */
export default function ImageUploader({ value = [], onChange, max = 8, folder }) {
  const { t } = useLang();
  const toast = useToast();

  const addRef = useRef(null);         // nayi photos ke liye (multiple)
  const swapRef = useRef(null);        // ek photo badalne ke liye (single)
  const swapAt = useRef(-1);           // kaunsi photo badli ja rahi hai

  const [ready, setReady] = useState(null);   // null = abhi pata nahi
  const [drag, setDrag] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addPct, setAddPct] = useState(0);
  const [swapping, setSwapping] = useState(-1);
  const [swapPct, setSwapPct] = useState(0);
  const [linkAt, setLinkAt] = useState(null);  // "new" | index
  const [link, setLink] = useState("");
  const [broken, setBroken] = useState({});    // { [url]: true }

  useEffect(() => {
    let alive = true;
    api.uploadsReady()
      .then((r) => alive && setReady(!!r.ready))
      .catch(() => alive && setReady(false));
    return () => { alive = false; };
  }, []);

  const room = max - value.length;
  const busy = adding || swapping >= 0;

  const pick = (files) =>
    Array.from(files || []).filter((f) => f.type.startsWith("image/"));

  const tooBig = (f) => f.size > MAX_MB * 1024 * 1024;

  /* ---------------- nayi photo jodna ---------------- */
  async function addFiles(fileList) {
    const files = pick(fileList);
    if (!files.length || busy) return;
    if (room <= 0) return toast.error(t("upload.full"));
    if (files.some(tooBig)) return toast.error(t("upload.hint", { mb: MAX_MB }));

    setAdding(true);
    setAddPct(1);
    try {
      const res = await api.uploadImages(files.slice(0, room), {
        folder,
        onProgress: (p) => setAddPct(Math.max(1, p)),
      });
      const added = (res.images || []).map((i) => ({ ...i, alt: "", altHi: "" }));
      onChange([...value, ...added].slice(0, max));
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message || t("upload.failed"));
    } finally {
      setAdding(false);
      setAddPct(0);
      if (addRef.current) addRef.current.value = "";
    }
  }

  /* ---------------- ek photo badalna ---------------- */
  function askSwap(i) {
    if (busy) return;
    swapAt.current = i;
    swapRef.current?.click();
  }

  async function swapFile(fileList) {
    const i = swapAt.current;
    const file = pick(fileList)[0];
    if (i < 0 || !file) return reset();
    if (tooBig(file)) { toast.error(t("upload.hint", { mb: MAX_MB })); return reset(); }

    const old = value[i];
    setSwapping(i);
    setSwapPct(1);
    try {
      const res = await api.uploadImages([file], {
        folder,
        onProgress: (p) => setSwapPct(Math.max(1, p)),
      });
      const fresh = (res.images || [])[0];
      if (!fresh) throw new Error(t("upload.failed"));

      // Alt text wahin ka wahin rehta hai — photo badli hai, uska matlab nahi
      onChange(value.map((img, j) =>
        j === i ? { ...fresh, alt: img.alt || "", altHi: img.altHi || "" } : img
      ));
      setBroken((b) => ({ ...b, [old?.url]: false }));
      toast.success(t("upload.replaced"));

      // Nayi chadh gayi, ab purani Cloudinary se hata dein
      if (old?.publicId) {
        try { await api.deleteUpload(old.publicId); } catch { /* baad mein saaf ho jayegi */ }
      }
    } catch (err) {
      toast.error(err.message || t("upload.failed"));
    } finally {
      reset();
    }

    function reset() {
      setSwapping(-1);
      setSwapPct(0);
      swapAt.current = -1;
      if (swapRef.current) swapRef.current.value = "";
    }
  }

  /* ---------------- baaki ---------------- */
  const patch = (i, next) =>
    onChange(value.map((img, j) => (j === i ? { ...img, ...next } : img)));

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

  function saveLink() {
    const url = link.trim();
    if (!url) return;
    if (linkAt === "new") {
      onChange([...value, { url, alt: "", altHi: "", publicId: "" }].slice(0, max));
    } else {
      const old = value[linkAt];
      patch(linkAt, { url, publicId: "", width: 0, height: 0 });
      setBroken((b) => ({ ...b, [old?.url]: false }));
      if (old?.publicId) api.deleteUpload(old.publicId).catch(() => {});
    }
    setLink("");
    setLinkAt(null);
  }

  const openLink = (at, current = "") => { setLinkAt(at); setLink(current); };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); if (!busy) setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
      className={`space-y-4 rounded-3xl transition-colors ${
        drag ? "bg-gold/6 outline-2 outline-dashed outline-gold/50" : ""
      }`}
    >
      {ready === false && (
        <div className="flex gap-3 rounded-2xl border border-gold/30 bg-gold/8 px-4 py-3.5">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-gold-deep" />
          <div>
            <p className="text-sm font-medium">{t("upload.notConfigured")}</p>
            <p className="mt-0.5 text-xs text-fg-muted">{t("upload.notConfiguredHelp")}</p>
          </div>
        </div>
      )}

      {/* ---------- header: ginti + jodne ke buttons ---------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-fg-muted">{t("upload.count", { n: value.length, max })}</p>

        <div className="flex items-center gap-2">
          {ready !== false && (
            <button
              type="button"
              onClick={() => addRef.current?.click()}
              disabled={room <= 0 || busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold
                         text-on-ink transition-transform active:scale-95 disabled:opacity-40"
            >
              {adding ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              {value.length ? t("upload.addMore") : t("upload.addPhoto")}
            </button>
          )}
          <button
            type="button"
            onClick={() => openLink("new")}
            disabled={room <= 0 || busy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-fg/15 px-3 py-2 text-xs
                       text-fg-muted transition-colors hover:border-fg/35 hover:text-fg disabled:opacity-40"
          >
            <Link2 size={13} /> {t("upload.addLink")}
          </button>
        </div>
      </div>

      {/* ---------- naye photo ka progress ---------- */}
      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-surface/60 px-4 py-3">
              <Loader2 size={16} className="shrink-0 animate-spin text-gold-ui" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium">{t("upload.uploading")}</p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-fg/10">
                  <motion.div
                    className="h-full rounded-full bg-gold"
                    animate={{ width: `${addPct}%` }}
                    transition={{ duration: 0.25 }}
                  />
                </div>
              </div>
              <span className="shrink-0 text-xs tabular-nums text-fg-muted">{addPct}%</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- link daalne ka box ---------- */}
      <AnimatePresence>
        {linkAt !== null && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex gap-2 rounded-2xl bg-surface/60 p-3"
          >
            <input
              className="field !min-h-10 !py-1.5 text-sm"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.preventDefault(); saveLink(); }
                if (e.key === "Escape") setLinkAt(null);
              }}
              placeholder={t("upload.linkPlaceholder")}
              autoFocus
            />
            <button
              type="button"
              onClick={saveLink}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-on-ink"
              aria-label={t("common.save")}
            >
              <Check size={16} />
            </button>
            <button
              type="button"
              onClick={() => setLinkAt(null)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-fg/15 text-fg-muted"
              aria-label={t("common.close")}
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- photo cards ---------- */}
      {value.length === 0 ? (
        <button
          type="button"
          onClick={() => ready !== false && addRef.current?.click()}
          className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed
                     border-fg/15 bg-surface/40 px-5 py-10 text-center transition-colors
                     hover:border-gold/45 hover:bg-surface"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/12 text-gold-deep">
            <UploadCloud size={22} />
          </span>
          <p className="mt-1 text-sm font-medium">{t("upload.addFirst")}</p>
          <p className="text-xs text-fg-muted">{t("upload.drop")}</p>
          <p className="mt-1 text-[11px] text-fg-muted/70">{t("upload.hint", { mb: MAX_MB })}</p>
        </button>
      ) : (
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {value.map((img, i) => {
              const isSwapping = swapping === i;
              const isBroken = broken[img.url];
              return (
                <motion.li
                  key={img.publicId || img.url || i}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className={`rounded-2xl border bg-surface/40 p-3 transition-colors ${
                    isBroken ? "border-danger/40 bg-danger/5" : "border-fg/8"
                  }`}
                >
                  <div className="flex gap-3">
                    {/* thumb */}
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-navy-50 ring-1 ring-fg/8 dark:bg-navy-100">
                      {img.url && !isBroken ? (
                        <img
                          src={img.url}
                          alt=""
                          className="h-full w-full object-contain p-1"
                          onError={() => setBroken((b) => ({ ...b, [img.url]: true }))}
                          onLoad={() => isBroken && setBroken((b) => ({ ...b, [img.url]: false }))}
                        />
                      ) : (
                        <span className="grid h-full place-items-center text-danger/50">
                          <ImageOff size={18} />
                        </span>
                      )}

                      {i === 0 && !isSwapping && (
                        <span className="absolute inset-x-0 bottom-0 bg-gold/90 py-0.5 text-center text-[10px] font-semibold text-navy-950">
                          {t("upload.cover")}
                        </span>
                      )}

                      {/* badalte waqt isi thumb par progress */}
                      <AnimatePresence>
                        {isSwapping && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 grid place-items-center gap-1 bg-ink/70 text-on-ink"
                          >
                            <Loader2 size={18} className="animate-spin" />
                            <span className="text-[10px] tabular-nums">{swapPct}%</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* bich ka hissa */}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-fg/8 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-fg-muted">
                          {t("upload.slot", { n: i + 1 })}
                        </span>
                        <p className="flex min-w-0 items-center gap-1.5 truncate text-[11px] text-fg-muted/70">
                          {img.publicId ? (
                            <><Cloud size={11} className="shrink-0 text-gold-ui" /> {t("upload.onCloud")}</>
                          ) : (
                            <><Link2 size={11} className="shrink-0" /> {t("upload.linked")}</>
                          )}
                          {img.width > 0 && <span className="tabular-nums">· {img.width}×{img.height}</span>}
                        </p>
                      </div>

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
                    </div>

                    {/* order + cover */}
                    <div className="flex shrink-0 flex-col gap-1">
                      <IconBtn onClick={() => makeCover(i)} disabled={i === 0 || busy} label={t("upload.setCover")}>
                        <Star size={14} className={i === 0 ? "fill-gold-ui text-gold-ui" : ""} />
                      </IconBtn>
                      <IconBtn onClick={() => move(i, -1)} disabled={i === 0 || busy} label={t("upload.moveUp")}>
                        <ArrowUp size={14} />
                      </IconBtn>
                      <IconBtn onClick={() => move(i, 1)} disabled={i === value.length - 1 || busy} label={t("upload.moveDown")}>
                        <ArrowDown size={14} />
                      </IconBtn>
                    </div>
                  </div>

                  {/* toot-phoot ki chetavni */}
                  {isBroken && (
                    <p className="mt-2.5 flex gap-2 rounded-xl bg-danger/10 px-3 py-2 text-[11px] text-danger">
                      <AlertTriangle size={13} className="mt-px shrink-0" />
                      <span><b>{t("upload.broken")}</b> — {t("upload.brokenHelp")}</span>
                    </p>
                  )}

                  {/* is photo ke apne kaam */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-fg/8 pt-2.5">
                    {ready !== false && (
                      <ActionBtn onClick={() => askSwap(i)} disabled={busy} icon={isSwapping ? Loader2 : RefreshCw} spin={isSwapping}>
                        {isSwapping ? t("upload.replacing") : t("upload.replace")}
                      </ActionBtn>
                    )}
                    <ActionBtn onClick={() => openLink(i, img.url || "")} disabled={busy} icon={Link2}>
                      {t("upload.changeLink")}
                    </ActionBtn>
                    <ActionBtn onClick={() => remove(i)} disabled={busy} icon={Trash2} danger>
                      {t("common.remove")}
                    </ActionBtn>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>

          {/* aakhir mein jodne ki jagah */}
          {room > 0 && ready !== false && (
            <li>
              <button
                type="button"
                onClick={() => addRef.current?.click()}
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed
                           border-fg/15 px-4 py-4 text-sm font-medium text-fg-muted transition-colors
                           hover:border-gold/45 hover:bg-surface hover:text-fg disabled:opacity-40"
              >
                <Plus size={16} /> {t("upload.addMore")}
              </button>
              <p className="mt-1.5 text-center text-[11px] text-fg-muted/60">
                {t("upload.dropAnywhere")}
              </p>
            </li>
          )}
        </ul>
      )}

      {/* chhupe hue file inputs — jodna aur badalna alag-alag */}
      <input
        ref={addRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(e) => addFiles(e.target.files)}
      />
      <input
        ref={swapRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => swapFile(e.target.files)}
      />
    </div>
  );
}

function IconBtn({ children, onClick, disabled, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid h-8 w-8 place-items-center rounded-lg border border-fg/12 text-fg-muted
                 transition-colors hover:border-fg/35 hover:text-fg disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function ActionBtn({ children, onClick, disabled, icon: Icon, danger, spin }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium
                  transition-colors disabled:opacity-40 ${
                    danger
                      ? "border-danger/25 text-danger hover:border-danger hover:bg-danger/8"
                      : "border-fg/12 text-fg-muted hover:border-fg/35 hover:text-fg"
                  }`}
    >
      <Icon size={13} className={spin ? "animate-spin" : ""} />
      {children}
    </button>
  );
}
