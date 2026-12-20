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

  if (tone === "light") {
    return <img src={light} alt={label} className={className} style={style} draggable="false" />;
  }

  return (
    <>
      <img
        src={dark}
        alt={label}
        className={`${className} dark:hidden`}
        style={style}
        draggable="false"
      />
      <img
        src={light}
        alt=""
        aria-hidden="true"
        className={`${className} hidden dark:block`}
        style={style}
        draggable="false"
      />
    </>
  );
}

/** Home link ke saath wrapped logo — navbar ke liye. */
export function LogoLink({ className = "", ...props }) {
  const { t } = useLang();
  return (
    <Link
      to="/"
      aria-label={t("nav.home")}
      className={`inline-flex shrink-0 items-center transition-opacity duration-300 hover:opacity-80 ${className}`}
    >
      <Logo {...props} />
    </Link>
  );
}
