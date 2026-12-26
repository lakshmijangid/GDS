import { useState } from "react";
import { Star } from "lucide-react";
import { useLang } from "../context/LanguageContext";

/**
 * Stars — do roop:
 *  - padhne ke liye (default): aadha star bhi dikhata hai, 4.3 → saaDhe chaar
 *  - `interactive`: rating chunne ke liye, hover/tap par preview
 */
export default function Stars({ value = 5, size = 16, className = "", showHalf = true }) {
  const { t } = useLang();
  const v = Number(value) || 0;

  return (
    <span
      className={`inline-flex items-center gap-0.5 ${className}`}
      role="img"
      aria-label={t("reviews.starsLabel", { n: v })}
    >
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = showHalf
          ? Math.max(0, Math.min(1, v - i + 1))
          : v >= i - 0.5 ? 1 : 0;
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Star size={size} strokeWidth={1.5} className="absolute inset-0 text-fg/25" />
            {fill > 0 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
                aria-hidden="true"
              >
                <Star size={size} strokeWidth={1.5} className="fill-gold-ui text-gold-ui" />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

/** Rating chunne wala control — form ke liye. */
export function StarPicker({ value = 0, onChange, size = 34, className = "" }) {
  const { t } = useLang();
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const labels = [t("reviews.rate1"), t("reviews.rate2"), t("reviews.rate3"), t("reviews.rate4"), t("reviews.rate5")];

  return (
    <div className={className}>
      <div className="flex items-center gap-1.5" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(0)}
            aria-label={t("reviews.starLabel", { n })}
            aria-pressed={value === n}
            className="grid place-items-center rounded-xl p-1.5 transition-transform duration-200
                       hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2
                       focus-visible:outline-gold-ui active:scale-95"
          >
            <Star
              size={size}
              strokeWidth={1.6}
              className={`transition-colors duration-200 ${
                n <= shown ? "fill-gold text-gold-ui" : "text-fg/25"
              }`}
            />
          </button>
        ))}
      </div>
      <p className={`mt-1 h-5 text-sm font-medium transition-opacity duration-200 ${
        shown ? "text-gold-deep opacity-100" : "text-fg-muted/70 opacity-100"
      }`}>
        {shown ? labels[shown - 1] : t("reviews.ratingHint")}
      </p>
    </div>
  );
}
