import * as Icons from "lucide-react";
import Reveal, { RevealGroup, RevealItem } from "./Reveal";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";

const iconMap = {
  seat: Icons.Armchair,
  light: Icons.Lightbulb,
  reflective: Icons.Eye,
  speaker: Icons.Volume2,
  charging: Icons.Zap,
  aluminium: Icons.Feather,
  portable: Icons.Briefcase,
  mobility: Icons.PersonStanding,
  // purane/extra icons
  flashlight: Icons.Flashlight,
  shield: Icons.ShieldCheck,
  ruler: Icons.Ruler,
  feather: Icons.Feather,
  battery: Icons.BatteryCharging,
};

export default function Features() {
  const { product } = useSite();
  const { t } = useLang();
  if (!product?.features?.length) return null;

  return (
    <section id="features" className="section relative">
      <div className="container-x">
        <Reveal className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <p className="eyebrow mb-4">{t("features.eyebrow")}</p>
          <h2 className="text-[2rem] sm:text-5xl">
            {t("features.titleA")} <span className="italic text-gold-deep">{t("features.titleB")}</span>
          </h2>
          <p className="mt-5 text-fg-muted">
            {t("features.subtitle")}
          </p>
        </Reveal>

        <RevealGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {product.features.map((f) => {
            const Icon = iconMap[f.icon] || Icons.Sparkles;
            return (
              <RevealItem key={f.title}>
                <article className="card group h-full p-7 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-xl">
                  <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-ink text-gold-light transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                    <Icon size={21} strokeWidth={1.6} />
                  </span>
                  <h3 className="mb-2 text-xl">{f.title}</h3>
                  <p className="text-[15px] leading-relaxed text-fg-muted">{f.text}</p>
                </article>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
