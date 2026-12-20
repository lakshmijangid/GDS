import { Star } from "lucide-react";

export default function Stars({ value = 5, size = 16, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          strokeWidth={1.5}
          className={i <= Math.round(value) ? "fill-gold-ui text-gold-ui" : "text-fg/25"}
        />
      ))}
    </span>
  );
}
