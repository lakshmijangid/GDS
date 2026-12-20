import { Link } from "react-router-dom";
import { useLang } from "../context/LanguageContext";

/**
 * Brand logo. Light aur dark theme ke liye alag artwork hai —
 * navy wala light background par, cream wala dark par.
 *
 * variant: "horizontal" (navbar) · "mark" (chhota, sirf nishaan) · "full" (stacked + tagline)
 * tone:    "auto" theme ke saath badalta hai · "light" hamesha cream (dark surfaces par)
 */
const SRC = {
  nav: ["/logo-nav.png", "/logo-nav-light.png"],
  horizontal: ["/logo-horizontal.png", "/logo-horizontal-light.png"],
  mark: ["/logo-mark.png", "/logo-mark-light.png"],
  full: ["/logo-full.png", "/logo-full-light.png"],
};

export default function Logo({
  variant = "horizontal",
  tone = "auto",
  className = "",
  height,
  alt,
}) {
  const { t } = useLang();
  const [dark, light] = SRC[variant] || SRC.horizontal;
  const label = alt ?? t("common.brand");
  const style = height ? { height } : undefined;
  const cls = `w-auto max-w-full object-contain ${className}`;

  if (tone === "light") {
    return <img src={light} alt={label} className={cls} style={style} draggable="false" />;
  }

  return (
    <>
      <img
        src={dark}
        alt={label}
        className={`${cls} dark:hidden`}
        style={style}
        draggable="false"
      />
      <img
        src={light}
        alt=""
        aria-hidden="true"
        className={`${cls} hidden dark:block`}
        style={style}
        draggable="false"
      />
    </>
  );
}

/**
 * Home link ke saath wrapped logo — navbar ke liye.
 * `className` LOGO (img) par lagta hai, wrapper par nahi —
 * warna image apne natural size par render ho jaati hai.
 */
export function LogoLink({ className = "", wrapperClassName = "", ...props }) {
  const { t } = useLang();
  return (
    <Link
      to="/"
      aria-label={t("nav.home")}
      className={`inline-flex shrink-0 items-center transition-opacity duration-300 hover:opacity-80 ${wrapperClassName}`}
    >
      <Logo className={className} {...props} />
    </Link>
  );
}
