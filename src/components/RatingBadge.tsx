import { useI18n } from "@/lib/i18n";
import type { BathState, Level, Rating } from "@/lib/surf";
import { cn } from "@/lib/utils";

const IDEAL = "bg-rating-ideal text-rating-ideal-foreground";
const MEDIO = "bg-rating-medio text-rating-medio-foreground";
const DIFICIL = "bg-rating-dificil text-rating-dificil-foreground";

const STYLES: Record<Rating, string> = {
  Ideal: IDEAL,
  Médio: MEDIO,
  Difícil: DIFICIL,
  Evitar: DIFICIL,
  Fraco: "bg-muted text-muted-foreground",
  "Sem onda": "bg-muted text-muted-foreground",
};
const BATH_STYLES: Record<BathState, string> = {
  good: IDEAL,
  caution: MEDIO,
  avoid: DIFICIL,
  danger: DIFICIL,
};

const BADGE = "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-sm font-bold";

/** Surf conditions, always labelled with the level they refer to. */
export function RatingBadge({
  rating,
  level,
  className,
}: {
  rating: Rating;
  level: Level;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <span className={cn(BADGE, STYLES[rating], className)}>
      {rating === "Sem onda"
        ? t.rating[rating]
        : `${t.sheet.surfForLevel(t.level[level])}: ${t.rating[rating]}`}
    </span>
  );
}

/** Sea state for swimmers and families: "Banho / Família: Mar Calmo". */
export function BathBadge({ state, className }: { state: BathState; className?: string }) {
  const { t } = useI18n();
  return (
    <span className={cn(BADGE, "shrink", BATH_STYLES[state], className)}>
      {t.sheet.bath}: {t.bath[state]}
    </span>
  );
}
