import { ExternalLink, LifeBuoy } from "lucide-react";

import { APA_LINKS, bathingStatus, seasonDate } from "@/lib/bathing";
import { useI18n } from "@/lib/i18n";
import { MESSAGES } from "@/lib/messages";

/** Official lifeguard and bathing-season facts (APA) for a beach on the day being looked at. */
export function BathingCard({
  beachId,
  date,
  dayLabel,
}: {
  beachId: string;
  /** Peniche date (YYYY-MM-DD) of the forecast being shown. */
  date: string;
  /** "Hoje" or "Amanhã", in the visitor's language. */
  dayLabel: string;
}) {
  const { t, lang } = useI18n();
  const status = bathingStatus(beachId, date);
  const htmlLang = MESSAGES[lang].htmlLang;
  const links = [
    { href: APA_LINKS.water, label: t.sheet.apaLinkWater },
    { href: APA_LINKS.restrictions, label: t.sheet.apaLinkRestrictions },
  ];

  return (
    <section className="mt-3 rounded-2xl bg-muted p-3">
      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
        <LifeBuoy className="size-5" /> {t.sheet.apaTitle}
      </h3>
      <p className="mt-1 text-base">
        <span className="font-semibold">{dayLabel}:</span>{" "}
        {status.kind === "guarded" && t.sheet.apaGuarded}
        {status.kind === "unguarded" && t.sheet.apaUnguarded}
        {status.kind === "outOfSeason" && t.sheet.apaOutOfSeason}
        {status.kind === "notListed" && t.sheet.apaNotListed}
      </p>
      {status.kind !== "notListed" && (
        <p className="mt-1 text-sm text-muted-foreground">
          {t.sheet.apaSeason(
            seasonDate(status.water.seasonStart, htmlLang),
            seasonDate(status.water.seasonEnd, htmlLang),
          )}
        </p>
      )}
      <p className="mt-2 text-sm font-semibold">{t.sheet.apaFlag}</p>
      <ul className="mt-2 grid gap-1 text-sm font-medium underline underline-offset-4">
        {links.map(({ href, label }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              data-umami-event="apa-link"
              data-umami-event-beach={beachId}
              className="inline-flex min-h-8 items-center gap-1"
            >
              {label} <ExternalLink className="size-3.5" />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">{t.sheet.apaSource}</p>
    </section>
  );
}
