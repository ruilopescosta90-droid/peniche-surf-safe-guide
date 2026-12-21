import type { Rating } from "@/lib/surf";
import { cn } from "@/lib/utils";

const STYLES: Record<Rating, string> = {
  Ideal: "bg-rating-ideal text-rating-ideal-foreground",
  Médio: "bg-rating-medio text-rating-medio-foreground",
  Difícil: "bg-rating-dificil text-rating-dificil-foreground",
};

export function RatingBadge({ rating, className }: { rating: Rating; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-sm font-bold",
        STYLES[rating],
        className,
      )}
    >
      {rating}
    </span>
  );
}
