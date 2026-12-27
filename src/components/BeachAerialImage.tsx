import { beachAerialImage } from "@/lib/beach-images";
import type { Beach } from "@/lib/beaches";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function BeachAerialCredit({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <p className={cn("text-[11px] leading-snug text-muted-foreground", className)}>
      {t.sheet.aerialCreditBefore}
      <a
        className="underline underline-offset-2"
        href="https://creativecommons.org/licenses/by/4.0/"
        target="_blank"
        rel="noreferrer"
      >
        CC BY 4.0
      </a>
      {t.sheet.aerialCreditAfter}
    </p>
  );
}

/**
 * DGT aerial crop. In the detail sheet it carries the alt text and credit;
 * in the list it is a decorative thumbnail inside a button already named by
 * the beach, with one shared credit line above the list.
 */
export function BeachAerialImage({ beach, variant }: { beach: Beach; variant: "detail" | "list" }) {
  const { t } = useI18n();
  const src = beachAerialImage(beach.id);
  if (!src) return null;

  if (variant === "list") {
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        width={1200}
        height={800}
        loading="lazy"
        decoding="async"
        className="aspect-[3/2] h-16 w-20 shrink-0 rounded-2xl object-cover"
      />
    );
  }

  return (
    <figure className="mt-3">
      <img
        src={src}
        alt={t.sheet.aerialAlt(beach.name)}
        width={1200}
        height={800}
        loading="lazy"
        decoding="async"
        className="aspect-[3/2] h-36 w-full rounded-2xl object-cover sm:h-44"
      />
      <BeachAerialCredit className="mt-1" />
    </figure>
  );
}
