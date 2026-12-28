import { Link } from "@tanstack/react-router";
import { Megaphone, Navigation, Timer, TriangleAlert, Waves, Wind, X } from "lucide-react";
import type { ReactNode } from "react";

import { BeachAerialImage } from "@/components/BeachAerialImage";
import { BeachFeedback } from "@/components/BeachFeedback";
import { BathingCard } from "@/components/BathingCard";
import { BathBadge, RatingBadge } from "@/components/RatingBadge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import { manualNote, type ManualAssessment } from "@/lib/admin-logic";
import { bathingStatus } from "@/lib/bathing";
import { directionsUrl, type Beach } from "@/lib/beaches";
import type { SlotConditions } from "@/lib/conditions";
import { useI18n } from "@/lib/i18n";
import type { AppMode } from "@/lib/preferences";
import {
  formatKm,
  formatNumber,
  sectorIndex,
  type BathAssessment,
  type Level,
  type Recommendation,
} from "@/lib/surf";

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
  mode: AppMode;
  userLevel: Level | null;
  bath: BathAssessment | null;
  distance: number | null;
  manual?: ManualAssessment[];
  onClose: () => void;
  onRetry: () => void;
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
  mode,
  userLevel,
  bath,
  distance,
  manual = [],
  onClose,
  onRetry,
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
            <div className="flex items-start justify-between gap-3">
              <DrawerTitle className="min-w-0 font-display text-2xl leading-tight">
                {beach.name}
              </DrawerTitle>
              <DrawerClose
                aria-label={t.sheet.close}
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-5" aria-hidden="true" />
              </DrawerClose>
            </div>
            <DrawerDescription className="mt-1 text-base">
              {distance !== null
                ? t.home.distance(formatKm(distance, t.decimal))
                : t.sheet.enableLocation}
            </DrawerDescription>

            <BeachAerialImage beach={beach} variant="detail" />

            {sea && rec ? (
              <>
                <div className="mt-3 flex flex-col items-start gap-2">
                  {mode === "surf" ? (
                    <>
                      <RatingBadge
                        rating={rec.rating}
                        level={userLevel ?? rec.level}
                        className="px-4 py-1.5 text-base"
                      />
                      <BathBadge
                        state={bath?.state ?? "caution"}
                        className="px-4 py-1.5 text-base"
                      />
                    </>
                  ) : (
                    <>
                      <BathBadge
                        state={bath?.state ?? "caution"}
                        className="px-4 py-1.5 text-base"
                      />
                      <RatingBadge
                        rating={rec.rating}
                        level={userLevel ?? rec.level}
                        className="px-4 py-1.5 text-base"
                      />
                    </>
                  )}
                </div>
                {bath && (
                  <p className="mt-3 rounded-2xl bg-muted p-3 text-base">
                    <span className="font-semibold">
                      {t.sheet.bath}: {t.bath[bath.state]}.
                    </span>{" "}
                    {t.sheet
                      .bathReason(
                        formatNumber(bath.localWaveHeight, t.decimal),
                        Math.round(sea.wavePeriod),
                        bathingStatus(beach.id, date).kind === "guarded"
                          ? t.sheet.bathGuarded
                          : bathingStatus(beach.id, date).kind === "unguarded"
                            ? t.sheet.bathUnguarded
                            : bathingStatus(beach.id, date).kind === "outOfSeason"
                              ? t.sheet.bathOutOfSeason
                              : t.sheet.bathNotListed,
                      )
                      .trim()}
                  </p>
                )}
                <p className="mt-3 text-base">
                  <span className="font-semibold">{whenLabel}:</span>{" "}
                  {t.reason[rec.reason].replace(
                    "{wind}",
                    t.compassName[sectorIndex(sea.windDirection)] ?? "",
                  )}
                  {rec.rating !== "Sem onda" && (
                    <>
                      {" "}
                      {t.sheet.recommendedLevel}: {t.level[rec.level]}.
                    </>
                  )}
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
                {rec.rating !== "Sem onda" && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {t.sheet.offshoreNote(formatNumber(rec.localWaveHeight, t.decimal))}
                  </p>
                )}
              </>
            ) : (
              <div className="mt-3 rounded-2xl bg-muted p-3 text-base" role="alert">
                <p>{t.sheet.forecastFailed}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-2 min-h-11 font-bold underline underline-offset-4"
                >
                  {t.home.retry}
                </button>
              </div>
            )}

            {manual.map((item) => (
              <div
                key={item.id}
                className="mt-4 rounded-2xl border-2 border-primary bg-accent/40 p-3"
              >
                <p className="text-sm font-bold uppercase tracking-wide">
                  {t.sheet.manualTitle} · {item.mode === "surf" ? t.home.surfMode : t.home.swimMode}
                </p>
                <p className="mt-1 text-base">{manualNote(item, lang)}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t.sheet.manualUntil(
                    new Intl.DateTimeFormat(t.htmlLang, {
                      timeZone: "Europe/Lisbon",
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(item.expiresAt)),
                    item.authorLabel,
                  )}
                </p>
              </div>
            ))}

            <div className="mt-4 rounded-2xl border-2 border-rating-medio bg-card p-3">
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                <TriangleAlert className="size-5 text-rating-dificil" /> {t.sheet.habitualTitle}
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

            <BeachFeedback
              key={beach.id}
              beach={beach}
              date={date}
              whenLabel={whenLabel}
              sea={sea}
              rec={rec}
              bath={bath}
              mode={mode}
              userLevel={userLevel}
            />

            <p className="mt-4 text-center text-xs text-muted-foreground">
              {t.sheet.dataNote} · {t.home.disclaimer}{" "}
              <a
                className="underline underline-offset-2"
                href="https://open-meteo.com/"
                target="_blank"
                rel="noreferrer"
              >
                Open-Meteo
              </a>{" "}
              · CC BY 4.0 ·{" "}
              <Link to="/termos" className="underline underline-offset-2">
                {t.terms.link}
              </Link>{" "}
              ·{" "}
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
