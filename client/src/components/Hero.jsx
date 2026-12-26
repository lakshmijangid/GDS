import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ShieldCheck, Truck, RotateCcw, ArrowRight, Phone } from "lucide-react";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";
import { inr } from "../lib/api";
import Stars from "./Stars";

export default function Hero() {
  const { product, settings, rating } = useSite();
  const { t } = useLang();
  const ref = useRef(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-8%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0.3]);

  if (!product) return <div className="h-screen" />;

  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  const ease = [0.16, 1, 0.3, 1];

  return (
    <section ref={ref} className="relative overflow-hidden pt-24 pb-10 sm:pt-36 sm:pb-16 md:pb-24">
      {/* Warm ambient glow */}
      <div className="pointer-events-none absolute inset-x-0 -top-20 h-[36rem] glow-gold opacity-70" />
      <div className="pointer-events-none absolute inset-0 grain" />

      <div className="container-x relative grid items-center gap-8 px-5 sm:gap-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        {/* ---------- Left: copy ---------- */}
        <motion.div style={{ y: textY, opacity: fade }}>
          {rating?.count > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
              className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-fg/10 bg-elevated/60 py-1.5 pl-2.5 pr-4 backdrop-blur-sm"
            >
              <Stars value={rating.avg} size={14} />
              <span className="text-[13px] text-fg-muted">
                <strong className="font-semibold text-fg">{rating.avg}</strong> ·{" "}
                {t("hero.trustedBy", { n: rating.count })}
              </span>
            </motion.div>
          )}

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.05, ease }}
            className="text-[2.25rem] leading-[1.06] min-[400px]:text-[2.6rem] sm:text-6xl lg:text-[4.2rem]"
          >
            {t("hero.titleA")}{" "}
            <span className="relative inline-block">
              <span className="relative z-10 italic text-gold-deep">{t("hero.titleB")}</span>
              <motion.svg
                viewBox="0 0 300 14"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 z-0 h-3 w-full text-gold-ui/35"
                fill="none"
              >
                <motion.path
                  d="M2 9C60 3 120 3 180 7c40 2.5 70 3 118 1"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.1, delay: 0.7, ease }}
                />
              </motion.svg>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18, ease }}
            className="mt-5 max-w-xl text-base leading-relaxed text-fg-muted sm:mt-6 sm:text-lg"
          >
            {product.shortDescription}
          </motion.p>

          {/* Price */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.28, ease }}
            className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:mt-8"
          >
            <span className="font-display text-4xl font-semibold sm:text-[2.75rem]">
              {inr(product.price)}
            </span>
            {product.mrp > product.price && (
              <>
                <span className="text-lg text-fg-muted/60 line-through">{inr(product.mrp)}</span>
                <span className="rounded-full bg-gold/15 px-3 py-1 text-sm font-semibold text-gold-deep">
                  {t("hero.save", { n: discount })}
                </span>
              </>
            )}
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.36, ease }}
            className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row"
          >
            <Link to="/checkout" className="btn-gold group text-base">
              {t("hero.orderCod")}
              <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            {settings?.phone && (
              <a href={`tel:${settings.phone}`} className="btn-outline text-base">
                <Phone size={17} className="text-gold-ui" /> {t("hero.orderPhone")}
              </a>
            )}
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-4 max-w-md pr-16 text-sm text-fg-muted/80 sm:pr-0"
          >
            {t("hero.noPayNow")}
          </motion.p>

          {/* Trust row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.56, ease }}
            className="mt-7 grid grid-cols-3 gap-2.5 border-t border-fg/8 pt-5 sm:mt-9 sm:gap-3 sm:pt-6"
          >
            {[
              { icon: Truck, title: t("hero.freeDelivery"), sub: t("hero.acrossIndia") },
              { icon: RotateCcw, title: t("hero.returnDays", { n: product.returnDays }), sub: t("hero.noQuestions") },
              { icon: ShieldCheck, title: t("hero.warrantyMonths", { n: product.warrantyMonths }), sub: t("hero.warranty") },
            ].map((t) => (
              <div key={t.title} className="flex flex-col gap-1.5">
                <t.icon size={19} className="text-gold-ui" strokeWidth={1.6} />
                <span className="text-[13px] font-medium leading-tight sm:text-sm">{t.title}</span>
                <span className="text-[11px] leading-tight text-fg-muted/70 sm:text-xs">{t.sub}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* ---------- Right: product image ---------- */}
        <motion.div
          style={{ y: imgY }}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.2, ease }}
          className="relative"
        >
          <div className="relative mx-auto aspect-square w-full max-w-[19rem] overflow-hidden rounded-[1.75rem] sm:aspect-[4/5] sm:max-w-md sm:rounded-[2rem] bg-gradient-to-br from-navy-50 to-navy-200 dark:from-navy-100 dark:to-navy-300 ring-1 ring-gold/25 dark:ring-gold/35">
            <div className="absolute inset-0 grain" />
            {product.images?.[0] && (
              <motion.img
                src={product.images[0].url}
                alt={product.images[0].alt || product.name}
                width="640"
                height="800"
                fetchPriority="high"
                className="h-full w-full object-contain p-8"
                animate={reduce ? {} : { y: [0, -12, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
          </div>

          {/* Floating feature chips */}
          {!reduce && (
            <>
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.9, ease }}
                className="absolute left-0 top-[18%] card hidden px-4 py-3 sm:block"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-deep">{t("hero.chipTorchTitle")}</p>
                <p className="text-sm text-fg-muted">{t("hero.chipTorchText")}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 1.05, ease }}
                className="absolute bottom-[16%] right-0 card hidden px-4 py-3 sm:block"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-deep">{t("hero.chipSeatTitle")}</p>
                <p className="text-sm text-fg-muted">{t("hero.chipSeatText")}</p>
              </motion.div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
