import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";



export default function TrustStrip() {
  const { settings } = useSite();
  const { t } = useLang();

  const items = [
    t("trust.allIndia"),
    t("trust.codSelected"),
    t("trust.returnPolicy"),
    t("trust.warranty"),
    t("trust.madeInIndia"),
    t("trust.deliveryTime"),
  ];

  const text = settings?.announcement;
  const list = text ? [...items, text] : items;
  const doubled = [...list, ...list];

  return (
    <div className="relative overflow-hidden border-y border-gold/20 bg-ink py-3.5 text-on-ink">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap" aria-hidden="true">
        {doubled.map((t, i) => (
          <span key={i} className="flex items-center gap-10 text-[13px] tracking-wide text-on-ink/70">
            {t}
            <span className="h-1 w-1 rounded-full bg-gold-ui" />
          </span>
        ))}
      </div>
      <span className="sr-only">{list.join(". ")}</span>
    </div>
  );
}
