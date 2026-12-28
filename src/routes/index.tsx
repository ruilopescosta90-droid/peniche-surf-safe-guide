import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ClientOnly, createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { ChevronRight, List, LocateFixed, Map as MapIcon } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";

import { BeachAerialCredit, BeachAerialImage } from "@/components/BeachAerialImage";
import { BeachSheet } from "@/components/BeachSheet";
import { ForecastPending } from "@/components/ForecastPending";
import { LanguageMenu } from "@/components/LanguageMenu";
import { ModeSelector } from "@/components/ModeSelector";
import { BathBadge, RatingBadge } from "@/components/RatingBadge";
import { useUserLocation } from "@/hooks/use-user-location";
import { bathingStatus } from "@/lib/bathing";
import {
  activeManualFor,
  applyManualBath,
  applyManualSurf,
  EMPTY_PUBLIC_CONTENT,
  mergeBeaches,
} from "@/lib/admin-logic";
import { getPublicContent } from "@/lib/admin.functions";
import { BEACHES, getBeach } from "@/lib/beaches";
import { conditionsQuery } from "@/lib/conditions";
import { useI18n } from "@/lib/i18n";
import { bathPinGlyph, surfPinGlyph } from "@/lib/map-pins";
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
  const activeTimeButtonRef = useRef<HTMLButtonElement | null>(null);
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

  // Keep the selected day/hour fully visible when the compact time row scrolls.
  useEffect(() => {
    if (isList) return;
    activeTimeButtonRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [chosen, tomorrow, isList]);

  const { data: publicContent = EMPTY_PUBLIC_CONTENT } = useQuery({
    queryKey: ["public-content"],
    queryFn: () => getPublicContent(),
    staleTime: 60_000,
    retry: false,
  });
  const beaches = useMemo(
    () => mergeBeaches(BEACHES, publicContent.beaches),
    [publicContent.beaches],
  );

  const rows = useMemo(() => {
    const list = beaches.map((beach) => {
      const cover = bathingStatus(beach.id, shownDate).kind;
      const automaticRec = sea ? recommend(beach, sea, userLevel) : null;
      const automaticBath = sea ? bathAssessment(beach, sea, cover) : null;
      return {
        beach,
        rec: automaticRec
          ? applyManualSurf(
              beach,
              automaticRec,
              activeManualFor(publicContent.manual, beach.id, "surf"),
              userLevel,
            )
          : null,
        bath: automaticBath
          ? applyManualBath(
              automaticBath,
              activeManualFor(publicContent.manual, beach.id, "banho"),
              cover,
            )
          : null,
        distance: position ? distanceKm(position, beach) : null,
      };
    });
    if (position) list.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    return list;
  }, [beaches, publicContent.manual, sea, position, userLevel, shownDate]);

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
            stateGlyph: bathPinGlyph(bath?.state),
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
          title:
            rec?.rating === "Sem onda"
              ? `${beach.name} — ${label}`
              : level
                ? `${beach.name} — ${t.sheet.surfForLevel(t.level[level])}: ${label}`
                : beach.name,
          lat: beach.lat,
          lon: beach.lon,
          label,
          glyph: "≈",
          stateGlyph: surfPinGlyph(rec?.rating),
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

  const selected = search.praia ? (beaches.find((b) => b.id === search.praia) ?? null) : null;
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

  const fetchedClock = result.ok
    ? new Intl.DateTimeFormat(MESSAGES[lang].htmlLang, {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Lisbon",
      }).format(new Date(result.data.fetchedAt))
    : null;
  const stale =
    result.ok && Date.now() - new Date(result.data.fetchedAt).getTime() > 30 * 60 * 1000;

  /**
   * Compact header over the map: brand, mode and level stay visible, the legend is one
   * short line, and the long source/safety text lives in a closed disclosure so the map
   * keeps most of the phone screen.
   */
  const headerControls = (
    <div className="pointer-events-auto rounded-3xl border border-border bg-card/95 px-3.5 py-2.5 shadow-card backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate font-display text-lg font-extrabold leading-tight">
            Peniche Surf &amp; Mar
          </h1>
          <p className="truncate text-xs font-medium leading-tight text-muted-foreground">
            {t.home.brandTagline}
          </p>
        </div>
        <LanguageMenu className="shrink-0" />
      </div>
      <ModeSelector
        compact
        label={t.home.modeLabel}
        value={mode}
        onChange={pickMode}
        className="mt-2 shadow-none"
        options={[
          { value: "surf", label: `≈ ${t.home.surfMode}` },
          { value: "banho", label: `◎ ${t.home.swimMode}` },
        ]}
      />
      {mode === "surf" && (
        <ModeSelector
          compact
          label={t.home.levelLabel}
          value={levelSlug}
          onChange={pickLevel}
          className="mt-1.5 shadow-none"
          options={[
            { value: "iniciante", label: t.level.Iniciante },
            { value: "intermedio", label: t.level.Intermédio },
            { value: "avancado", label: t.level.Avançado },
          ]}
        />
      )}
      <p className="mt-1.5 text-[11px] font-semibold leading-snug text-muted-foreground">
        {mode === "surf" && !levelSlug ? `${t.home.chooseLevel} · ` : ""}
        {t.home.legend}
      </p>
      <div className="mt-0.5 flex items-center gap-1 text-[11px] leading-tight text-muted-foreground">
        <a
          className="font-semibold underline underline-offset-2"
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
        >
          Open-Meteo
        </a>
        <span aria-hidden="true">·</span>
        <span>CC BY 4.0</span>
        <span aria-hidden="true">·</span>
        <Link to="/termos" className="font-semibold underline underline-offset-2">
          {t.terms.link}
        </Link>
        {fetchedClock && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              {fetchedClock}
              {stale ? " ⚠" : ""}
            </span>
          </>
        )}
        <details className="group relative ml-auto">
          <summary className="cursor-pointer list-none font-semibold underline underline-offset-2 [&::-webkit-details-marker]:hidden">
            {t.home.sourceSafety}
          </summary>
          <div className="absolute right-0 top-full z-20 mt-2 max-h-[45dvh] w-[min(20rem,calc(100vw-2.5rem))] overflow-y-auto rounded-2xl border border-border bg-card p-3 text-xs leading-snug text-muted-foreground shadow-card">
            <p>{t.home.disclaimer}</p>
            <p className="mt-2">{t.home.sourceNote}</p>
            {fetchedClock && (
              <p className="mt-2">
                {t.home.fetchedAt(fetchedClock)}
                {stale ? ` ${t.home.staleWarning}` : ""}
              </p>
            )}
          </div>
        </details>
      </div>
    </div>
  );

  /**
   * One thin bottom bar: day + forecast hours in a single segmented row (scrollable in
   * longer languages) and the conditions in one small line under it.
   */
  const timeBar = (
    <div className={cn(FLOATING, "pointer-events-auto rounded-3xl p-1.5")}>
      <div className="flex snap-x items-center gap-1 overflow-x-auto scroll-px-3 pb-0.5 [mask-image:linear-gradient(to_right,transparent,black_0.5rem,black_calc(100%-0.5rem),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div role="group" aria-label={t.home.dayLabel} className="flex shrink-0 gap-1">
          {(["today", "tomorrow"] as const).map((day) => {
            const active = (day === "tomorrow") === tomorrow;
            return (
              <button
                key={day}
                ref={active ? activeTimeButtonRef : undefined}
                type="button"
                aria-pressed={active}
                onClick={() => pick(day)}
                className={cn(
                  "h-9 shrink-0 snap-start whitespace-nowrap rounded-full px-2.5 text-[13px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "bg-primary text-primary-foreground" : "text-foreground",
                )}
              >
                {day === "today" ? t.home.today : t.home.tomorrow}
              </button>
            );
          })}
        </div>
        <span aria-hidden="true" className="h-5 w-px shrink-0 bg-border" />
        <div role="group" aria-label={t.home.slotsLabel} className="flex shrink-0 gap-1">
          {(tomorrow ? TOMORROW_HOURS : TODAY_HOURS).map((option) => {
            const active = option === "now" ? chosen === undefined : option === chosen;
            return (
              <button
                key={option}
                ref={active ? activeTimeButtonRef : undefined}
                type="button"
                aria-pressed={active}
                onClick={() => pick(option)}
                className={cn(
                  "h-9 shrink-0 snap-start whitespace-nowrap rounded-full px-2.5 text-[13px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "bg-primary text-primary-foreground" : "text-foreground",
                )}
              >
                {option === "now" ? t.home.now : slotLabel(option)}
              </button>
            );
          })}
        </div>
      </div>
      <p
        className="flex flex-wrap items-baseline gap-x-1.5 px-2 pb-0.5 pt-1 text-[13px] font-semibold leading-snug"
        aria-label={whenLabel}
      >
        {sea ? (
          <>
            <span className="whitespace-nowrap text-muted-foreground">
              {tomorrow
                ? `${t.home.tomorrow} ${slotLabel(chosen ?? 8)}`
                : chosen
                  ? slotLabel(chosen)
                  : nowClock}
              {" ·"}
            </span>
            <span className="whitespace-nowrap">
              {t.home.waves(formatNumber(sea.waveHeight, t.decimal), Math.round(sea.wavePeriod))}
              {" ·"}
            </span>
            <span className="whitespace-nowrap">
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
  );

  const controls = (
    <div className="grid gap-2">
      {headerControls}
      {timeBar}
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
          <BeachAerialCredit className="mt-2 px-1" />
          <ul className="mt-3 grid gap-3">
            {rows.map(({ beach, rec, bath, distance }) => (
              <li key={beach.id}>
                <button
                  type="button"
                  onClick={() => select(beach.id)}
                  className="grid min-h-20 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border border-border bg-card p-3 text-left shadow-card transition-transform active:scale-[0.98] sm:p-4"
                >
                  <BeachAerialImage beach={beach} variant="list" />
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

          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 px-3 pt-[calc(0.5rem+env(safe-area-inset-top))]">
            <div className="mx-auto max-w-md">{headerControls}</div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-3 pb-2">
            <div className="mx-auto flex max-w-md flex-col gap-2">
              {locationHint && wantsCenter && (
                <p
                  role="status"
                  className="pointer-events-auto max-w-[16rem] self-end rounded-2xl border border-border bg-card/95 p-3 text-sm font-medium shadow-card"
                >
                  {locationHint}
                </p>
              )}
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={toggleView}
                  className={cn(
                    FLOATING,
                    "pointer-events-auto flex h-10 items-center gap-1.5 px-3.5 text-[13px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  <List className="size-4" /> {t.home.listShort}
                </button>
                <button
                  type="button"
                  onClick={nearMe}
                  className={cn(
                    FLOATING,
                    "pointer-events-auto flex h-10 items-center gap-1.5 px-3.5 text-[13px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  <LocateFixed className="size-4 text-user-location" /> {t.home.nearMe}
                </button>
              </div>
              {timeBar}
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
        manual={
          selected
            ? publicContent.manual.filter(
                (m) => m.beachId === selected.id && activeManualFor([m], m.beachId, m.mode),
              )
            : []
        }
        onClose={() => select(undefined)}
        onRetry={() => void refetch()}
      />
    </main>
  );
}
