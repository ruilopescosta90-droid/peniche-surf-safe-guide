import { Link } from "@tanstack/react-router";
import { Megaphone, Navigation, Timer, TriangleAlert, Waves, Wind } from "lucide-react";
import type { ReactNode } from "react";

import { BathingCard } from "@/components/BathingCard";
import { BathBadge, RatingBadge } from "@/components/RatingBadge";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { directionsUrl, type Beach } from "@/lib/beaches";
import type { SlotConditions } from "@/lib/conditions";
import { useI18n } from "@/lib/i18n";
import { bathState, formatKm, formatNumber, sectorIndex, type Recommendation } from "@/lib/surf";

interface Props {
  beach: Beach | null;
  /** "Condições atuais • 09:35" or "Previsão das 12:00". */
  whenLabel: string;
  /** Peniche date (YYYY-MM-DD) of the forecast being shown, for the season and lifeguard facts. */
  date: string;
  /** "Hoje" or "Amanhã", in the visitor's language. */
  dayLabel: string;
  sea: SlotConditions | null;
  rec: Recommendation | null;
  distance: number | null;
  onClose: () => void;
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-muted p-3">
      <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 text-xl font-bold leading-tight">{value}</dd>
    </div>
  );
}

export function BeachSheet({
  beach,
  whenLabel,
  date,
  dayLabel,
  sea,
  rec,
  distance,
  onClose,
}: Props) {
  const { t, lang } = useI18n();
  const short = (deg: number) => t.compassShort[sectorIndex(deg)] ?? "";

  return (
    <Drawer
      open={beach !== null}
      onOpenChange={(open) => !open && onClose()}
      shouldScaleBackground={false}
    >
      <DrawerContent className="mx-auto max-h-[88dvh] max-w-md rounded-t-3xl">
        {beach && (
          <div className="overflow-y-auto px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
            <DrawerTitle className="font-display text-2xl leading-tight">{beach.name}</DrawerTitle>
            <DrawerDescription className="mt-1 text-base">
              {distance !== null
                ? t.home.distance(formatKm(distance, t.decimal))
                : t.sheet.enableLocation}
            </DrawerDescription>

            {sea && rec ? (
              <>
                <div className="mt-3 flex flex-col items-start gap-2">
                  <RatingBadge rating={rec.rating} className="px-4 py-1.5 text-base" />
                  <BathBadge state={bathState(sea.waveHeight)} className="px-4 py-1.5 text-base" />
                </div>
                <p className="mt-3 text-base">
                  <span className="font-semibold">{whenLabel}:</span>{" "}
                  {t.reason[rec.reason].replace(
                    "{wind}",
                    t.compassName[sectorIndex(sea.windDirection)] ?? "",
                  )}{" "}
                  {t.sheet.recommendedLevel}: {t.level[rec.level]}.
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-2">
                  <Stat
                    icon={<Waves className="size-4" />}
                    label={t.sheet.waveHeight}
                    value={`${formatNumber(sea.waveHeight, t.decimal)} m`}
                  />
                  <Stat
                    icon={<Timer className="size-4" />}
                    label={t.sheet.period}
                    value={`${Math.round(sea.wavePeriod)} s`}
                  />
                  <Stat
                    icon={<Wind className="size-4" />}
                    label={t.sheet.wind}
                    value={`${short(sea.windDirection)} · ${Math.round(sea.windSpeed)} km/h`}
                  />
                  <Stat
                    icon={<Waves className="size-4" />}
                    label={t.sheet.swell}
                    value={`${short(sea.swellDirection)} ${Math.round(sea.swellDirection)}°`}
                  />
                </dl>
                <p className="mt-2 text-sm text-muted-foreground">
                  {t.sheet.offshoreNote(formatNumber(rec.localWaveHeight, t.decimal))}
                </p>
              </>
            ) : (
              <p className="mt-3 rounded-2xl bg-muted p-3 text-base">{t.sheet.forecastFailed}</p>
            )}

            <div className="mt-4 rounded-2xl border-2 border-rating-medio bg-card p-3">
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                <TriangleAlert className="size-5 text-rating-dificil" /> {t.sheet.safetyWarning}
              </p>
              <p className="mt-1 text-base">{beach.warning[lang]}</p>
            </div>

            <BathingCard beachId={beach.id} date={date} dayLabel={dayLabel} />

            <Button asChild size="xl" className="mt-4 w-full">
              <a
                href={directionsUrl(beach)}
                data-umami-event="directions"
                data-umami-event-beach={beach.id}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Navigation /> {t.sheet.directions}
              </a>
            </Button>

            <section className="mt-4 rounded-3xl border-2 border-dashed border-sun bg-card p-4">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                <Megaphone className="size-5 shrink-0" /> {t.sheet.slotTitle}
              </h3>
              <p className="mt-1 text-base text-foreground/90">{t.sheet.slotText}</p>
              <Button asChild variant="sun" size="xl" className="mt-3 w-full">
                <Link
                  to="/parceiros"
                  search={{ praia: beach.id }}
                  data-umami-event="partner-slot-click"
                  data-umami-event-beach={beach.id}
                >
                  {t.sheet.slotButton}
                </Link>
              </Button>
            </section>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              {t.sheet.dataNote} ·{" "}
              <Link to="/privacidade" className="underline underline-offset-2">
                {t.privacy.link}
              </Link>
            </p>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
