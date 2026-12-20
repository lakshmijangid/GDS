import { Link } from "react-router-dom";
import { ArrowRight, Phone, ShieldCheck } from "lucide-react";
import Reveal from "./Reveal";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";
import { inr } from "../lib/api";
import PincodeCheck from "./PincodeCheck";

export default function FinalCTA() {
  const { product, settings } = useSite();
  const { t } = useLang();
  if (!product) return null;

  return (
    <section className="section relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-full glow-gold opacity-60" />

      <Reveal className="container-x relative">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow mb-4">{t("cta.eyebrow")}</p>
          <h2 className="text-[2.1rem] sm:text-5xl">
            {t("cta.titleA")} <span className="italic text-gold-deep">{t("cta.titleB")}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg leading-relaxed text-fg-muted">
            {t("cta.subtitle")}
          </p>

          <div className="mt-8 flex flex-wrap items-baseline justify-center gap-x-3">
            <span className="font-display text-4xl font-semibold">{inr(product.price)}</span>
            {product.mrp > product.price && (
              <span className="text-lg text-fg-muted/60 line-through">{inr(product.mrp)}</span>
            )}
          </div>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/checkout" className="btn-gold group text-base">
              {t("cta.orderNow")}
              <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            {settings?.phone && (
              <a href={`tel:${settings.phone}`} className="btn-outline text-base">
                <Phone size={17} className="text-gold-ui" /> {settings.phone}
              </a>
            )}
          </div>

          <p className="mt-5 flex items-center justify-center gap-2 text-sm text-fg-muted/80">
            <ShieldCheck size={15} className="text-gold-ui" />
            {t("cta.policies", { days: product.returnDays, months: product.warrantyMonths })}
          </p>

          <div className="mx-auto mt-10 max-w-sm">
            <PincodeCheck />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
