import { useEffect, useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "../context/LanguageContext";

/**
 * Full-screen photo viewer.
 * Keyboard (←/→/Esc), phone par swipe, aur peeche ka page scroll lock.
 *
 * photos: [{ url, name?, rating?, alt? }]
 */
export default function Lightbox({ photos = [], index = 0, onClose, onIndex }) {
  const { t } = useLang();
  const [i, setI] = useState(index);
  const startX = useRef(null);
  const open = photos.length > 0;

  useEffect(() => setI(index), [index]);

  const go = useCallback(
    (next) => {
      if (!photos.length) return;
      const n = (next + photos.length) % photos.length;
      setI(n);
      onIndex?.(n);
    },
    [photos.length, onIndex]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "ArrowRight") go(i + 1);
      if (e.key === "ArrowLeft") go(i - 1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, i, go, onClose]);

  if (!open) return null;
  const photo = photos[i];

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="fixed inset-0 z-[90] flex flex-col bg-navy-950/95 backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
      >
        {/* top bar */}
        <div
          className="flex shrink-0 items-center justify-between gap-3 px-4 text-on-ink/80
                     pt-[max(0.75rem,env(safe-area-inset-top))] pb-3"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-sm tabular-nums">
            {t("reviews.photoOf", { n: i + 1, total: photos.length })}
          </span>
          <button
            onClick={onClose}
            aria-label={t("common.close")}
            className="grid h-11 w-11 place-items-center rounded-full border border-on-ink/20
                       transition-colors hover:bg-on-ink/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* image */}
        <div
          className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-3"
          onClick={(e) => e.stopPropagation()}
          onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (startX.current == null) return;
            const dx = e.changedTouches[0].clientX - startX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1);
            startX.current = null;
          }}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={photo.url + i}
              src={photo.url}
              alt={photo.alt || ""}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
              draggable="false"
            />
          </AnimatePresence>

          {photos.length > 1 && (
            <>
              <button
                onClick={() => go(i - 1)}
                aria-label={t("gallery.prev")}
                className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center
                           rounded-full bg-navy-950/60 text-on-ink backdrop-blur-sm transition-colors
                           hover:bg-navy-950/85 sm:left-5"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                onClick={() => go(i + 1)}
                aria-label={t("gallery.next")}
                className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center
                           rounded-full bg-navy-950/60 text-on-ink backdrop-blur-sm transition-colors
                           hover:bg-navy-950/85 sm:right-5"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}
        </div>

        {/* caption + thumbs */}
        <div
          className="shrink-0 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          onClick={(e) => e.stopPropagation()}
        >
          {photo.name && (
            <p className="mb-2.5 text-center text-sm text-on-ink/70">
              {t("reviews.photoBy", { name: photo.name })}
            </p>
          )}
          {photos.length > 1 && (
            <div className="flex justify-center gap-2 overflow-x-auto pb-1">
              {photos.map((p, n) => (
                <button
                  key={p.url + n}
                  onClick={() => go(n)}
                  aria-label={t("reviews.photoOf", { n: n + 1, total: photos.length })}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 ${
                    n === i ? "border-gold" : "border-transparent opacity-45 hover:opacity-80"
                  }`}
                >
                  <img src={p.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
