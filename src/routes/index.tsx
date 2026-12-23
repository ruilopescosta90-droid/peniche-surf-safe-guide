import { useSuspenseQuery } from "@tanstack/react-query";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ChevronRight, List, LocateFixed, Map as MapIcon } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";

import { BeachSheet } from "@/components/BeachSheet";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { BathBadge, RatingBadge } from "@/components/RatingBadge";
import { useUserLocation } from "@/hooks/use-user-location";
import { BEACHES, getBeach } from "@/lib/beaches";
import { conditionsQuery } from "@/lib/conditions";
import { useI18n } from "@/lib/i18n";
import {
  addDays,
  bathState,
  distanceKm,
  formatKm,
  formatNumber,
  lisbonClock,
  lisbonDate,
  nearestHour,
  recommend,
  sectorIndex,
  slotLabel,
  SLOTS,
  type Slot,
} from "@/lib/surf";
import { cn } from "@/lib/utils";

const BeachMap = lazy(() => import("@/components/BeachMap"));

const DESCRIPTION =
  "Mapa das 16 praias de Peniche com as condições agora e a previsão de hoje às 08:00, 12:00, 16:00 e 19:00: ondas, vento, avisos de segurança e distância até ti.";

interface PraiasSearch {
  praia?: string;
  hora?: Slot;
  /** Absent means today; "amanha" shows tomorrow's forecast. */
  dia?: "amanha";
  vista?: "lista";
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): PraiasSearch => {
    const out: PraiasSearch = {};
    const praia = search["praia"];
    if (typeof praia === "string" && praia) out.praia = praia;
    const hora = SLOTS.find((s) => s === Number(search["hora"]));
    if (hora) out.hora = hora;
    if (search["dia"] === "amanha") out.dia = "amanha";
    if (search["vista"] === "lista") out.vista = "lista";
    return out;
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(conditionsQuery),
  head: () => ({
    meta: [
      { title: "Mapa das praias de Peniche: surf hoje | Peniche Surf & Mar" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Mapa das praias de Peniche: surf hoje" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FLOATING =
  "rounded-full border border-border bg-card/95 text-foreground shadow-card backdrop-blur-md";

function MapPlaceholder() {
  const { t } = useI18n();
  return (
    <div className="flex h-full items-center justify-center bg-muted text-base font-medium text-muted-foreground">
      {t.home.loadingMap}
    </div>
  );
}

/**
 * "Agora" is the absence of a chosen time; the others are the fixed forecast hours.
 * "Amanhã" / "Hoje" switch the day the hours belong to.
 */
type Option = Slot | "now" | "today" | "tomorrow";
const TODAY_OPTIONS: readonly Option[] = ["now", ...SLOTS, "tomorrow"];
const TOMORROW_OPTIONS: readonly Option[] = ["today", ...SLOTS];

function Index() {
  const { data: result, refetch } = useSuspenseQuery(conditionsQuery);
  const { t, lang } = useI18n();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { position, status, retry } = useUserLocation();
  const [recenterTick, setRecenterTick] = useState(0);
  const [wantsCenter, setWantsCenter] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  // The clock of Peniche (Europe/Lisbon). Until the page is live in the browser it is the
  // time of the forecast the server fetched, so server and browser draw the same first screen.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  const nowClock = now ? lisbonClock(now) : result.ok ? result.data.updatedAt : "12:00";
  const todayDate = now
    ? lisbonDate(now)
    : result.ok && result.data.date
      ? result.data.date
      : lisbonDate(new Date());

  // A forecast kept from yesterday (the app stayed open past midnight) has its hours shifted
  // by a day: fetch a fresh one, once per day, never in a loop.
  const refetchedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!now || !result.ok || !result.data.date) return;
    const today = lisbonDate(now);
    if (result.data.date !== today && refetchedFor.current !== today) {
      refetchedFor.current = today;
      void refetch();
    }
  }, [now, result, refetch]);

  // No chosen time means "Agora", which is also how the app always opens. Tomorrow has no
  // "now", so it opens on the morning.
  const tomorrow = search.dia === "amanha";
  const chosen: Slot | undefined = tomorrow ? (search.hora ?? 8) : search.hora;
  const hour = (tomorrow ? 24 : 0) + (chosen ?? nearestHour(nowClock));
  const sea = result.ok ? (result.data.hours[hour] ?? null) : null;
  const whenLabel = tomorrow
    ? t.home.forecastTomorrowAt(slotLabel(chosen ?? 8))
    : chosen
      ? t.home.forecastAt(slotLabel(chosen))
      : t.home.currentAt(nowClock);
  const shownDate = tomorrow ? addDays(todayDate, 1) : todayDate;
  const isList = search.vista === "lista";

  // Keep the picked time in view when the bar scrolls sideways on a small phone.
  useEffect(() => {
    const box = scroller.current;
    const active = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!box || !active) return;
    const left = active.offsetLeft - (box.clientWidth - active.offsetWidth) / 2;
    box.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [chosen, tomorrow]);

  const rows = useMemo(() => {
    const list = BEACHES.map((beach) => ({
      beach,
      rec: sea ? recommend(beach, sea) : null,
      distance: position ? distanceKm(position, beach) : null,
    }));
    if (position) list.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    return list;
  }, [sea, position]);

  const mapBeaches = useMemo(
    () =>
      rows.map(({ beach, rec }) => ({
        id: beach.id,
        title: beach.name,
        lat: beach.lat,
        lon: beach.lon,
        rating: rec?.rating ?? null,
      })),
    [rows],
  );

  const selected = search.praia ? (getBeach(search.praia) ?? null) : null;
  const selectedRow = selected ? rows.find((r) => r.beach.id === selected.id) : undefined;

  const select = (id: string | undefined) =>
    void navigate({
      to: ".",
      search: (prev) => {
        const { praia: _old, ...rest } = prev;
        return id ? { ...rest, praia: id } : rest;
      },
      replace: true,
      resetScroll: false,
    });

  const pick = (option: Option) =>
    void navigate({
      to: ".",
      search: (prev) => {
        const { hora: _hora, dia: _dia, ...rest } = prev;
        if (option === "now") return rest;
        if (option === "tomorrow")
          return { ...rest, ...(prev.hora ? { hora: prev.hora } : {}), dia: "amanha" as const };
        if (option === "today") return { ...rest, ...(prev.hora ? { hora: prev.hora } : {}) };
        return { ...rest, hora: option, ...(prev.dia ? { dia: prev.dia } : {}) };
      },
      replace: true,
      resetScroll: false,
    });

  const toggleView = () =>
    void navigate({
      to: ".",
      search: (prev) => {
        const { vista: _old, ...rest } = prev;
        return isList ? rest : { ...rest, vista: "lista" as const };
      },
      replace: true,
    });

  // "Perto de mim" pressed before the phone answered: centre as soon as it does.
  useEffect(() => {
    if (wantsCenter && position) {
      setWantsCenter(false);
      setRecenterTick((t) => t + 1);
    }
  }, [wantsCenter, position]);

  const nearMe = () => {
    if (position) {
      setRecenterTick((t) => t + 1);
    } else {
      setWantsCenter(true);
      retry();
    }
  };

  const locationHint =
    status === "denied"
      ? t.home.locationDenied
      : status === "unavailable"
        ? t.home.locationUnavailable
        : null;

  const topBar = (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
      <div className={cn(FLOATING, "min-w-0 p-1")}>
        <div
          ref={scroller}
          role="group"
          aria-label={t.home.slotsLabel}
          className="relative flex snap-x gap-1 overflow-x-auto scroll-smooth rounded-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {(tomorrow ? TOMORROW_OPTIONS : TODAY_OPTIONS).map((option) => {
            const isDay = option === "today" || option === "tomorrow";
            const active = option === "now" ? chosen === undefined : option === chosen;
            const label =
              option === "now"
                ? t.home.now
                : option === "today"
                  ? `‹ ${t.home.today}`
                  : option === "tomorrow"
                    ? `${t.home.tomorrow} ›`
                    : slotLabel(option);
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isDay ? undefined : active}
                onClick={() => pick(option)}
                className={cn(
                  "h-11 min-w-[4.75rem] shrink-0 snap-start rounded-full px-3 text-base font-bold transition-colors",
                  active ? "bg-primary text-primary-foreground" : "text-foreground",
                  isDay && "text-muted-foreground",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
      <button
        type="button"
        onClick={toggleView}
        className={cn(FLOATING, "flex h-[3.25rem] items-center gap-1.5 px-4 text-sm font-bold")}
      >
        {isList ? <MapIcon className="size-4" /> : <List className="size-4" />}
        {isList ? t.home.mapView : t.home.listView}
      </button>
    </div>
  );

  const compass = (deg: number) => t.compassShort[sectorIndex(deg)] ?? "";

  const summary = (
    <div className="mt-2 flex items-start justify-between gap-2">
      <p
        className={cn(
          FLOATING,
          "min-w-0 rounded-2xl px-4 py-1.5 text-sm font-semibold leading-snug",
        )}
      >
        {sea ? (
          <>
            <span className="block truncate text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {whenLabel}
            </span>
            <span className="block truncate">
              {t.home.waves(formatNumber(sea.waveHeight, t.decimal), Math.round(sea.wavePeriod))}
              {" · "}
              {t.home.wind(compass(sea.windDirection), Math.round(sea.windSpeed))}
            </span>
          </>
        ) : (
          <>
            {t.home.noForecast}{" "}
            <button
              type="button"
              onClick={() => void refetch()}
              className="pointer-events-auto font-bold underline underline-offset-4"
            >
              {t.home.retry}
            </button>
          </>
        )}
      </p>
      <LanguageSwitcher tone="floating" className="pointer-events-auto" />
    </div>
  );

  return (
    <main>
      <h1 className="sr-only">{t.home.title}</h1>

      {isList ? (
        <div className="px-4 pt-[calc(0.75rem+env(safe-area-inset-top))]">
          {topBar}
          {summary}
          <h2 className="mt-5 px-1 text-xl font-bold">
            {position ? t.home.sortedNear : t.home.sortedNorthSouth}
          </h2>
          {!position && (
            <p className="mt-1 px-1 text-sm text-muted-foreground">
              {locationHint ?? t.home.enableLocationSort}
            </p>
          )}
          <ul className="mt-3 grid gap-3">
            {rows.map(({ beach, rec, distance }) => (
              <li key={beach.id}>
                <button
                  type="button"
                  onClick={() => select(beach.id)}
                  className="grid min-h-20 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border border-border bg-card p-4 text-left shadow-card transition-transform active:scale-[0.98]"
                >
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-lg font-bold">{beach.name}</span>
                      {rec && <RatingBadge rating={rec.rating} />}
                    </span>
                    {sea && (
                      <span className="mt-1.5 flex">
                        <BathBadge state={bathState(sea.waveHeight)} />
                      </span>
                    )}
                    <span className="mt-1 block text-sm font-medium text-muted-foreground">
                      {distance !== null
                        ? t.home.distance(formatKm(distance, t.decimal))
                        : beach.warning[lang]}
                    </span>
                  </span>
                  <ChevronRight className="size-6 shrink-0 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="fixed inset-x-0 top-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] isolate">
          <div className="absolute inset-0 z-0">
            <ClientOnly fallback={<MapPlaceholder />}>
              <Suspense fallback={<MapPlaceholder />}>
                <BeachMap
                  beaches={mapBeaches}
                  selectedId={selected?.id ?? null}
                  user={position}
                  recenterTick={recenterTick}
                  onSelect={select}
                  mapLabel={t.home.mapLabel}
                  userLabel={t.home.yourLocation}
                />
              </Suspense>
            </ClientOnly>
          </div>

          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
            <div className="pointer-events-auto mx-auto max-w-md">{topBar}</div>
            <div className="mx-auto max-w-md">{summary}</div>
          </div>

          <div className="pointer-events-none absolute right-3 bottom-8 z-10 flex max-w-[16rem] flex-col items-end gap-2">
            {locationHint && wantsCenter && (
              <p
                role="status"
                className="rounded-2xl border border-border bg-card/95 p-3 text-sm font-medium shadow-card"
              >
                {locationHint}
              </p>
            )}
            <button
              type="button"
              onClick={nearMe}
              className={cn(
                FLOATING,
                "pointer-events-auto flex h-14 items-center gap-2 px-5 text-base font-bold",
              )}
            >
              <LocateFixed className="size-5 text-user-location" /> {t.home.nearMe}
            </button>
          </div>
        </div>
      )}

      <BeachSheet
        beach={selected}
        whenLabel={whenLabel}
        date={shownDate}
        dayLabel={tomorrow ? t.home.tomorrow : t.home.today}
        sea={sea}
        rec={selectedRow?.rec ?? null}
        distance={selectedRow?.distance ?? null}
        onClose={() => select(undefined)}
      />
    </main>
  );
}
