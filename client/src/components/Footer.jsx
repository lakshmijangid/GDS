import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, MessageCircle, Instagram, Facebook, Youtube } from "lucide-react";
import { useSite } from "../context/SiteContext";
import { useLang } from "../context/LanguageContext";
import Logo from "./Logo";

export default function Footer() {
  const { settings, product } = useSite();
  const { t } = useLang();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-ink text-on-ink grain">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[40rem] -translate-x-1/2 glow-gold opacity-40" />

      <div className="container-x relative px-5 pb-28 pt-14 sm:px-8 sm:pb-16 sm:pt-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo variant="full" tone="light" className="mb-5 h-28 w-auto" />
            <p className="max-w-sm text-sm leading-relaxed text-on-ink/60">
              {product?.tagline ? `${product.tagline} — ` : ""}{t("footer.tagline")}
            </p>

            <div className="mt-6 flex gap-2">
              {settings?.socials?.instagram && (
                <a href={settings.socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"
                   className="grid h-10 w-10 place-items-center rounded-full border border-on-ink/15 transition-colors hover:border-gold hover:text-gold-ui">
                  <Instagram size={17} />
                </a>
              )}
              {settings?.socials?.facebook && (
                <a href={settings.socials.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"
                   className="grid h-10 w-10 place-items-center rounded-full border border-on-ink/15 transition-colors hover:border-gold hover:text-gold-ui">
                  <Facebook size={17} />
                </a>
              )}
              {settings?.socials?.youtube && (
                <a href={settings.socials.youtube} target="_blank" rel="noreferrer" aria-label="YouTube"
                   className="grid h-10 w-10 place-items-center rounded-full border border-on-ink/15 transition-colors hover:border-gold hover:text-gold-ui">
                  <Youtube size={17} />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
              {t("footer.site")}
            </h4>
            <ul className="space-y-2.5 text-sm text-on-ink/60">
              <li><a href="/#features" className="transition-colors hover:text-on-ink">{t("nav.features")}</a></li>
              <li><a href="/#how" className="transition-colors hover:text-on-ink">{t("nav.how")}</a></li>
              <li><a href="/#reviews" className="transition-colors hover:text-on-ink">{t("nav.reviews")}</a></li>
              <li><a href="/#faq" className="transition-colors hover:text-on-ink">{t("nav.faq")}</a></li>
              <li><Link to="/track" className="transition-colors hover:text-on-ink">{t("nav.track")}</Link></li>
              <li><Link to="/checkout" className="transition-colors hover:text-on-ink">{t("nav.order")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
              {t("footer.contact")}
            </h4>
            <ul className="space-y-3 text-sm text-on-ink/60">
              {settings?.phone && (
                <li>
                  <a href={`tel:${settings.phone}`} className="flex items-start gap-2.5 transition-colors hover:text-on-ink">
                    <Phone size={15} className="mt-1 shrink-0 text-gold-ui" /> {settings.phone}
                  </a>
                </li>
              )}
              {settings?.whatsapp && (
                <li>
                  <a href={`https://wa.me/91${settings.whatsapp}`} target="_blank" rel="noreferrer"
                     className="flex items-start gap-2.5 transition-colors hover:text-on-ink">
                    <MessageCircle size={15} className="mt-1 shrink-0 text-gold-ui" /> WhatsApp
                  </a>
                </li>
              )}
              {settings?.email && (
                <li>
                  <a href={`mailto:${settings.email}`} className="flex items-start gap-2.5 break-all transition-colors hover:text-on-ink">
                    <Mail size={15} className="mt-1 shrink-0 text-gold-ui" /> {settings.email}
                  </a>
                </li>
              )}
              {settings?.addressText && (
                <li className="flex items-start gap-2.5">
                  <MapPin size={15} className="mt-1 shrink-0 text-gold-ui" /> {settings.addressText}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-on-ink/10 pt-6 sm:mt-14 text-xs text-on-ink/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings?.brandName || t("common.brand")}. {t("footer.rights")}</p>
          <p className="flex items-center gap-4">
            <span>{t("trust.allIndia")}</span>
            <span className="h-1 w-1 rounded-full bg-on-ink/30" />
            <span>{t("hero.returnDays", { n: product?.returnDays || 7 })}</span>
            <span className="h-1 w-1 rounded-full bg-on-ink/30" />
            <span>{t("checkout.warrantyLine", { n: product?.warrantyMonths || 12 })}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
