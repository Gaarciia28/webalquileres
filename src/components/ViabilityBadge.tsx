import type { ViabilityRating } from "@/types/finance";
import { RATING_EMOJI, RATING_LABELS } from "@/lib/services/financialCalculator";

const STYLES: Record<ViabilityRating, string> = {
  VIABLE:
    "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
  AJUSTADO:
    "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
  NO_RECOMENDABLE:
    "bg-red-100 text-red-800 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800",
};

export function ViabilityBadge({
  rating,
  size = "md",
}: {
  rating: ViabilityRating;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${STYLES[rating]} ${
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"
      }`}
    >
      <span aria-hidden>{RATING_EMOJI[rating]}</span>
      {RATING_LABELS[rating]}
    </span>
  );
}
