import Reveal from "./Reveal";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";

export default function Specs() {
  const { product } = useSite();
  const { t } = useLang();
  if (!product?.specs?.length) return null;

  return (
    <section className="section">
      <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow mb-4">{t("specs.eyebrow")}</p>
          <h2 className="text-[2rem] sm:text-[2.75rem]">
            {t("specs.titleA")} <span className="italic text-gold-deep">{t("specs.titleB")}</span>
          </h2>
          <p className="mt-5 text-fg-muted">
            {t("specs.subtitle")}
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <dl className="divide-y divide-fg/8 border-y border-fg/8">
            {product.specs.map((s, i) => (
              <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3.5 sm:py-4">
                <dt className="text-xs font-medium uppercase tracking-wider text-fg-muted/80 sm:text-sm">
                  {s.label}
                </dt>
                <dd className="ml-auto text-right text-[15px] font-medium sm:text-base">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
