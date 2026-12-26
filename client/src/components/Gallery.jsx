import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import Reveal from "./Reveal";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";
import Lightbox from "./Lightbox";

export default function Gallery() {
  const { product } = useSite();
  const { t } = useLang();
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const [zoom, setZoom] = useState(false);

  const images = product?.images || [];
  if (!images.length) return null;

  const go = (next) => {
    setDir(next > active ? 1 : -1);
    setActive((next + images.length) % images.length);
  };

  return (
    <section className="section bg-surface">
      <div className="container-x grid items-center gap-9 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="eyebrow mb-4">{t("gallery.eyebrow")}</p>
          <h2 className="text-[2rem] sm:text-5xl">
            {t("gallery.titleA")} <span className="italic text-gold-deep">{t("gallery.titleB")}</span>
          </h2>
          <div className="mt-6 space-y-4 text-fg-muted">
            {(product.description || []).map((p, i) => (
              <p key={i} className="leading-relaxed">{p}</p>
            ))}
          </div>

          {product.highlights?.length > 0 && (
            <ul className="mt-8 grid gap-2.5 sm:grid-cols-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-[15px]">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-ui" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={0.12}>
          <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy-50 to-navy-200 dark:from-navy-100 dark:to-navy-300 ring-1 ring-gold/25 dark:ring-gold/35">
            <div className="absolute inset-0 grain" />
            <AnimatePresence mode="wait" custom={dir}>
              <motion.img
                key={active}
                src={images[active].url}
                alt={images[active].alt || product.name}
                custom={dir}
                initial={{ opacity: 0, x: dir * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -40 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 h-full w-full cursor-zoom-in object-contain p-10"
                loading="lazy"
                onClick={() => setZoom(true)}
              />
            </AnimatePresence>

            <button
              onClick={() => setZoom(true)}
              aria-label={t("gallery.photo", { n: active + 1 })}
              className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full
                         bg-navy-900/70 text-on-ink backdrop-blur-sm transition-colors hover:bg-navy-900"
            >
              <Expand size={17} />
            </button>

            {images.length > 1 && (
              <>
                <button
                  onClick={() => go(active - 1)}
                  aria-label={t("gallery.prev")}
                  className="absolute left-2 top-1/2 grid h-10 w-10 sm:left-3 sm:h-11 sm:w-11 -translate-y-1/2 place-items-center rounded-full bg-navy-900/80 text-on-ink shadow-md backdrop-blur-sm transition-colors hover:bg-navy-900"
                >
                  <ChevronLeft size={19} />
                </button>
                <button
                  onClick={() => go(active + 1)}
                  aria-label={t("gallery.next")}
                  className="absolute right-2 top-1/2 grid h-10 w-10 sm:right-3 sm:h-11 sm:w-11 -translate-y-1/2 place-items-center rounded-full bg-navy-900/80 text-on-ink shadow-md backdrop-blur-sm transition-colors hover:bg-navy-900"
                >
                  <ChevronRight size={19} />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex gap-2 sm:mt-4 sm:gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => go(i)}
                  aria-label={t("gallery.photo", { n: i + 1 })}
                  className={`relative aspect-square flex-1 overflow-hidden rounded-xl border-2 bg-navy-50 dark:bg-navy-100 transition-all duration-300 ${
                    i === active ? "border-gold" : "border-transparent opacity-55 hover:opacity-85"
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-contain p-2" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </Reveal>
      </div>

      <Lightbox
        photos={zoom ? images.map((im) => ({ url: im.url, alt: im.alt || product.name })) : []}
        index={active}
        onIndex={setActive}
        onClose={() => setZoom(false)}
      />
    </section>
  );
}
