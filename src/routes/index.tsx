import { useSuspenseQuery } from "@tanstack/react-query";
import { ClientOnly, createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { ChevronRight, List, LocateFixed, Map as MapIcon } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";

import { BeachSheet } from "@/components/BeachSheet";
import { ForecastPending } from "@/components/ForecastPending";
import { LanguageMenu } from "@/components/LanguageMenu";
import { ModeSelector } from "@/components/ModeSelector";
import { BathBadge, RatingBadge } from "@/components/RatingBadge";
import { useUserLocation } from "@/hooks/use-user-location";
import { bathingStatus } from "@/lib/bathing";
import { BEACHES, getBeach } from "@/lib/beaches";
import { conditionsQuery } from "@/lib/conditions";
import { useI18n } from "@/lib/i18n";
import { MESSAGES } from "@/lib/messages";
import { langOf, pageMeta } from "@/lib/page-meta";
import {
  isAppMode,
  isLevelSlug,
  LEVEL_BY_SLUG,
  saveLevel,
  saveMode,
  storedLevel,
  storedMode,
  type AppMode,
  type LevelSlug,
} from "@/lib/preferences";
import {
  addDays,
  bathAssessment,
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

interface PraiasSearch {
  praia?: string;
  hora?: Slot;
  /** Absent means today; "amanha" shows tomorrow's forecast. */
  dia?: "amanha";
  vista?: "lista";
  modo?: AppMode;
  nivel?: LevelSlug;
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): PraiasSearch => {
    const out: PraiasSearch = {};
    const praia = search["praia"];
    if (typeof praia === "string" && getBeach(praia)) out.praia = praia;
    const hora = SLOTS.find((s) => s === Number(search["hora"]));
    if (hora) out.hora = hora;
    if (search["dia"] === "amanha") out.dia = "amanha";
    if (search["vista"] === "lista") out.vista = "lista";
    if (isAppMode(search["modo"])) out.modo = search["modo"];
    if (isLevelSlug(search["nivel"])) out.nivel = search["nivel"];
    return out;
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(conditionsQuery),
  pendingComponent: ForecastPending,
  head: ({ matches }) => ({ meta: pageMeta("home", langOf(matches)) }),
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
/** The hours row: tomorrow has no "Agora". */
const TODAY_HOURS: readonly (Slot | "now")[] = ["now", ...SLOTS];
const TOMORROW_HOURS: readonly (Slot | "now")[] = SLOTS;

function Index() {
  const { data: result, refetch } = useSuspenseQuery(conditionsQuery);
  const { t, lang } = useI18n();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const location = useLocation();
  const { position, status, retry } = useUserLocation();
  const [recenterTick, setRecenterTick] = useState(0);
  const [wantsCenter, setWantsCenter] = useState(false);
  const openedBeachRef = useRef<string | null>(null);
  const closingBeachRef = useRef<string | null>(null);
  const [storedPrefs, setStoredPrefs] = useState<{
    modo: AppMode | null;
    nivel: LevelSlug | null;
  }>({ modo: null, nivel: null });
  useEffect(() => {
    setStoredPrefs({ modo: storedMode(), nivel: storedLevel() });
  }, []);
  const mode: AppMode = search.modo ?? storedPrefs.modo ?? "surf";
  const levelSlug: LevelSlug | null = search.nivel ?? storedPrefs.nivel;
  const userLevel = levelSlug ? LEVEL_BY_SLUG[levelSlug] : null;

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

  const rows = useMemo(() => {
    const list = BEACHES.map((beach) => ({
      beach,
      rec: sea ? recommend(beach, sea, userLevel) : null,
      bath: sea ? bathAssessment(beach, sea, bathingStatus(beach.id, shownDate).kind) : null,
      distance: position ? distanceKm(position, beach) : null,
    }));
    if (position) list.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    return list;
  }, [sea, position, userLevel, shownDate]);

  const mapBeaches = useMemo(
    () =>
      rows.map(({ beach, rec, bath }) => {
        if (mode === "banho") {
          const label = bath ? t.bath[bath.state] : "—";
          return {
            id: beach.id,
            title: `${beach.name} — ${t.sheet.bath}: ${label}`,
            lat: beach.lat,
            lon: beach.lon,
            label,
            glyph: "◎",
            tone:
              bath?.state === "good"
                ? ("ideal" as const)
                : bath?.state === "caution"
                  ? ("medio" as const)
                  : bath?.state === "avoid" || bath?.state === "danger"
                    ? ("dificil" as const)
                    : ("none" as const),
          };
        }
        const level = userLevel ?? rec?.level;
        const label = rec ? t.rating[rec.rating] : "—";
        return {
          id: beach.id,
          title: level
            ? `${beach.name} — ${t.sheet.surfForLevel(t.level[level])}: ${label}`
            : beach.name,
          lat: beach.lat,
          lon: beach.lon,
          label,
          glyph: "≈",
          tone:
            rec?.rating === "Ideal"
              ? ("ideal" as const)
              : rec?.rating === "Médio"
                ? ("medio" as const)
                : rec?.rating === "Difícil" || rec?.rating === "Evitar"
                  ? ("dificil" as const)
                  : ("none" as const),
        };
      }),
    [rows, mode, t, userLevel],
  );

  // validateSearch drops unknown values; also remove them from the visible URL.
  useEffect(() => {
    const params = new URLSearchParams(location.searchStr);
    const rawPraia = params.get("praia");
    const rawModo = params.get("modo");
    const rawNivel = params.get("nivel");
    const invalidPraia = rawPraia !== null && !getBeach(rawPraia);
    const invalidModo = rawModo !== null && !isAppMode(rawModo);
    const invalidNivel = rawNivel !== null && !isLevelSlug(rawNivel);
    if (invalidPraia || invalidModo || invalidNivel) {
      void navigate({
        to: ".",
        search: (prev) => {
          const next = { ...prev };
          if (invalidPraia) delete next.praia;
          if (invalidModo) delete next.modo;
          if (invalidNivel) delete next.nivel;
          return next;
        },
        replace: true,
        resetScroll: false,
      });
    }
  }, [location.searchStr, navigate]);

  const selected = search.praia ? (getBeach(search.praia) ?? null) : null;
  const selectedRow = selected ? rows.find((r) => r.beach.id === selected.id) : undefined;

  const select = (id: string | undefined) => {
    if (id) {
      openedBeachRef.current = id;
      closingBeachRef.current = null;
      void navigate({
        to: ".",
        search: (prev) => ({ ...prev, praia: id }),
        replace: false,
        resetScroll: false,
      });
      return;
    }
    const current = search.praia;
    if (!current || closingBeachRef.current === current) return;
    closingBeachRef.current = current;
    if (openedBeachRef.current === current && window.history.length > 1) {
      openedBeachRef.current = null;
      window.history.back();
      return;
    }
    openedBeachRef.current = null;
    void navigate({
      to: ".",
      search: (prev) => {
        const { praia: _old, ...rest } = prev;
        return rest;
      },
      replace: true,
      resetScroll: false,
    });
  };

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

  const pickMode = (nextMode: AppMode) => {
    saveMode(nextMode);
    setStoredPrefs((prev) => ({ ...prev, modo: nextMode }));
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, modo: nextMode }),
      replace: true,
      resetScroll: false,
    });
  };

  const pickLevel = (nextLevel: LevelSlug) => {
    saveLevel(nextLevel);
    setStoredPrefs((prev) => ({ ...prev, nivel: nextLevel }));
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, nivel: nextLevel }),
      replace: true,
      resetScroll: false,
    });
  };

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

  const compass = (deg: number) => t.compassShort[sectorIndex(deg)] ?? "";

  const dayToggle = (
    <div role="group" aria-label={t.home.dayLabel} className={cn(FLOATING, "flex p-1")}>
      {(["today", "tomorrow"] as const).map((day) => {
        const active = (day === "tomorrow") === tomorrow;
        return (
          <button
            key={day}
            type="button"
            aria-pressed={active}
            onClick={() => pick(day)}
            className={cn(
              "h-9 rounded-full px-3.5 text-sm font-bold transition-colors",
              active ? "bg-primary text-primary-foreground" : "text-foreground",
            )}
          >
            {day === "today" ? t.home.today : t.home.tomorrow}
          </button>
        );
      })}
    </div>
  );

  const hours = (
    <div role="group" aria-label={t.home.slotsLabel} className="flex gap-1">
      {(tomorrow ? TOMORROW_HOURS : TODAY_HOURS).map((option) => {
        const active = option === "now" ? chosen === undefined : option === chosen;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => pick(option)}
            className={cn(
              "h-11 min-w-0 flex-1 rounded-full px-1 text-[15px] font-bold transition-colors",
              active ? "bg-primary text-primary-foreground" : "text-foreground",
            )}
          >
            {option === "now" ? t.home.now : slotLabel(option)}
          </button>
        );
      })}
    </div>
  );

  /**
   * Everything that sits over the map, kept small: day and language at the two top corners
   * (the middle of the map stays free), and one card with the hours and the conditions.
   */
  const controls = (
    <div className="grid gap-2">
      <div className="pointer-events-auto rounded-3xl border border-border bg-card/95 px-4 py-3 shadow-card backdrop-blur-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-xl font-extrabold leading-tight">
              Peniche Surf &amp; Mar
            </h1>
            <p className="mt-0.5 text-sm font-medium leading-snug text-muted-foreground">
              {t.home.brandTagline}
            </p>
          </div>
          <LanguageMenu className="shrink-0" />
        </div>
        <ModeSelector
          label={t.home.modeLabel}
          value={mode}
          onChange={pickMode}
          className="mt-3 shadow-none"
          options={[
            { value: "surf", label: `≈ ${t.home.surfMode}` },
            { value: "banho", label: `◎ ${t.home.swimMode}` },
          ]}
        />
        {mode === "surf" && (
          <>
            <ModeSelector
              label={t.home.levelLabel}
              value={levelSlug}
              onChange={pickLevel}
              className="mt-2 shadow-none"
              options={[
                { value: "iniciante", label: t.level.Iniciante },
                { value: "intermedio", label: t.level.Intermédio },
                { value: "avancado", label: t.level.Avançado },
              ]}
            />
            {!levelSlug && (
              <p className="mt-1.5 text-xs font-semibold text-muted-foreground">
                {t.home.chooseLevel}
              </p>
            )}
          </>
        )}
        <p className="mt-2 text-xs font-semibold leading-snug text-muted-foreground">
          {t.home.legend}
        </p>
        <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
          {t.home.disclaimer}{" "}
          <a
            className="font-semibold underline underline-offset-2"
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
          >
            Open-Meteo
          </a>{" "}
          · CC BY 4.0 ·{" "}
          <Link to="/termos" className="font-semibold underline underline-offset-2">
            {t.terms.link}
          </Link>
        </p>
        {result.ok && (
          <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
            {t.home.fetchedAt(
              new Intl.DateTimeFormat(MESSAGES[lang].htmlLang, {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Europe/Lisbon",
              }).format(new Date(result.data.fetchedAt)),
            )}
            {Date.now() - new Date(result.data.fetchedAt).getTime() > 30 * 60 * 1000 &&
              ` ${t.home.staleWarning}`}
          </p>
        )}
        <details className="mt-1 text-[11px] leading-snug text-muted-foreground">
          <summary className="cursor-pointer font-semibold">
            {t.home.sourceNote.split(":")[0]}
          </summary>
          <p className="mt-1">{t.home.sourceNote}</p>
        </details>
      </div>
      <div className="pointer-events-none flex items-start justify-between gap-2">
        <div className="pointer-events-auto">{dayToggle}</div>
      </div>
      <div className={cn(FLOATING, "pointer-events-auto rounded-3xl p-1")}>
        {hours}
        <p className="px-3 pb-1 pt-1.5 text-sm font-semibold leading-tight">
          {sea ? (
            <>
              <span className="block truncate text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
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
                className="font-bold underline underline-offset-4"
              >
                {t.home.retry}
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );

  return (
    <main>
      {isList ? (
        <div className="px-4 pt-[calc(0.75rem+env(safe-area-inset-top))]">
          {controls}
          <div className="mt-5 flex items-center justify-between gap-3">
            <h2 className="min-w-0 px-1 text-xl font-bold">
              {position ? t.home.sortedNear : t.home.sortedNorthSouth}
            </h2>
            <button
              type="button"
              onClick={toggleView}
              className={cn(
                FLOATING,
                "flex h-10 shrink-0 items-center gap-1.5 px-4 text-sm font-bold",
              )}
            >
              <MapIcon className="size-4" /> {t.home.mapView}
            </button>
          </div>
          {!position && (
            <p className="mt-1 px-1 text-sm text-muted-foreground">
              {locationHint ?? t.home.enableLocationSort}
            </p>
          )}
          <ul className="mt-3 grid gap-3">
            {rows.map(({ beach, rec, bath, distance }) => (
              <li key={beach.id}>
                <button
                  type="button"
                  onClick={() => select(beach.id)}
                  className="grid min-h-20 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border border-border bg-card p-4 text-left shadow-card transition-transform active:scale-[0.98]"
                >
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-lg font-bold">{beach.name}</span>
                      {mode === "surf" && rec && (
                        <RatingBadge rating={rec.rating} level={userLevel ?? rec.level} />
                      )}
                      {mode === "banho" && bath && <BathBadge state={bath.state} />}
                    </span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      {mode === "surf" && bath && <BathBadge state={bath.state} />}
                      {mode === "banho" && rec && (
                        <RatingBadge rating={rec.rating} level={userLevel ?? rec.level} />
                      )}
                    </span>
                    <span className="mt-1 block text-sm font-medium text-muted-foreground">
                      {distance !== null && `${t.home.distance(formatKm(distance, t.decimal))} · `}
                      {mode === "banho" && bath && sea
                        ? t.sheet.bathReason(
                            formatNumber(bath.localWaveHeight, t.decimal),
                            Math.round(sea.wavePeriod),
                            bathingStatus(beach.id, shownDate).kind === "guarded"
                              ? t.sheet.bathGuarded
                              : bathingStatus(beach.id, shownDate).kind === "unguarded"
                                ? t.sheet.bathUnguarded
                                : bathingStatus(beach.id, shownDate).kind === "outOfSeason"
                                  ? t.sheet.bathOutOfSeason
                                  : t.sheet.bathNotListed,
                          )
                        : rec
                          ? t.reason[rec.reason].replace(
                              "{wind}",
                              t.compassName[sectorIndex(sea?.windDirection ?? 0)] ?? "",
                            )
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
            <div className="mx-auto max-w-md">{controls}</div>
          </div>

          <div className="pointer-events-none absolute right-3 bottom-8 z-10 flex flex-col items-end gap-2">
            {locationHint && wantsCenter && (
              <p
                role="status"
                className="max-w-[16rem] rounded-2xl border border-border bg-card/95 p-3 text-sm font-medium shadow-card"
              >
                {locationHint}
              </p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleView}
                className={cn(
                  FLOATING,
                  "pointer-events-auto flex h-12 items-center gap-1.5 px-4 text-sm font-bold",
                )}
              >
                <List className="size-4" /> {t.home.listShort}
              </button>
              <button
                type="button"
                onClick={nearMe}
                className={cn(
                  FLOATING,
                  "pointer-events-auto flex h-12 items-center gap-2 px-4 text-sm font-bold",
                )}
              >
                <LocateFixed className="size-5 text-user-location" /> {t.home.nearMe}
              </button>
            </div>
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
        mode={mode}
        userLevel={userLevel}
        bath={selectedRow?.bath ?? null}
        distance={selectedRow?.distance ?? null}
        onClose={() => select(undefined)}
        onRetry={() => void refetch()}
      />
    </main>
  );
}
