import { useSuspenseQuery } from "@tanstack/react-query";
import { ClientOnly, createFileRoute, useHydrated } from "@tanstack/react-router";
import { ChevronRight, List, LocateFixed, Map as MapIcon } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";

import { BeachSheet } from "@/components/BeachSheet";
import { RatingBadge } from "@/components/RatingBadge";
import { useUserLocation } from "@/hooks/use-user-location";
import { BEACHES, getBeach } from "@/lib/beaches";
import { conditionsQuery } from "@/lib/conditions";
import {
  compassShort,
  distanceKm,
  formatDistance,
  formatNumber,
  nearestSlot,
  recommend,
  slotLabel,
  SLOTS,
  type Slot,
} from "@/lib/surf";
import { cn } from "@/lib/utils";

const BeachMap = lazy(() => import("@/components/BeachMap"));

const DESCRIPTION =
  "Mapa das 16 praias de Peniche com a previsão de hoje às 08:00, 12:00 e 16:00: ondas, vento, avisos de segurança e distância até ti.";

interface PraiasSearch {
  praia?: string;
  hora?: Slot;
  vista?: "lista";
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): PraiasSearch => {
    const out: PraiasSearch = {};
    const praia = search["praia"];
    if (typeof praia === "string" && praia) out.praia = praia;
    const hora = SLOTS.find((s) => s === Number(search["hora"]));
    if (hora) out.hora = hora;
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
  return (
    <div className="flex h-full items-center justify-center bg-muted text-base font-medium text-muted-foreground">
      A carregar o mapa...
    </div>
  );
}

function Index() {
  const { data: result } = useSuspenseQuery(conditionsQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const hydrated = useHydrated();
  const { position, status, retry } = useUserLocation();
  const [recenterTick, setRecenterTick] = useState(0);
  const [wantsCenter, setWantsCenter] = useState(false);

  // Before the page is live in the browser there is no "now", so start on midday.
  const [autoSlot, setAutoSlot] = useState<Slot>(12);
  useEffect(() => {
    const now = new Date();
    setAutoSlot(nearestSlot(now.getHours() + now.getMinutes() / 60));
  }, []);
  const slot = search.hora ?? autoSlot;
  const sea = result.ok ? result.data.slots[slot] : null;
  const isList = search.vista === "lista";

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
        name: beach.name,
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

  const setSlot = (next: Slot) =>
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, hora: next }),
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
      ? "Localização bloqueada. Ativa-a nas definições do telemóvel para veres as distâncias."
      : status === "unavailable"
        ? "Não foi possível obter a tua localização."
        : null;

  const topBar = (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
      <div
        role="group"
        aria-label="Horário da previsão"
        className={cn(FLOATING, "grid grid-cols-3 gap-1 p-1")}
      >
        {SLOTS.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={hydrated && s === slot}
            onClick={() => setSlot(s)}
            className={cn(
              "h-11 rounded-full text-base font-bold transition-colors",
              hydrated && s === slot ? "bg-primary text-primary-foreground" : "text-foreground",
            )}
          >
            {slotLabel(s)}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={toggleView}
        className={cn(FLOATING, "flex h-[3.25rem] items-center gap-1.5 px-4 text-sm font-bold")}
      >
        {isList ? <MapIcon className="size-4" /> : <List className="size-4" />}
        {isList ? "Ver no Mapa" : "Ver em Lista"}
      </button>
    </div>
  );

  const summary = (
    <p
      className={cn(
        FLOATING,
        "mt-2 w-fit max-w-full truncate px-4 py-1.5 text-sm font-semibold",
      )}
    >
      {sea
        ? `Ondas ${formatNumber(sea.waveHeight)} m · ${Math.round(sea.wavePeriod)} s · Vento ${compassShort(sea.windDirection)} ${Math.round(sea.windSpeed)} km/h`
        : "Previsão do mar indisponível agora"}
    </p>
  );

  return (
    <main>
      <h1 className="sr-only">Praias de Peniche</h1>

      {isList ? (
        <div className="px-4 pt-[calc(0.75rem+env(safe-area-inset-top))]">
          {topBar}
          {summary}
          <h2 className="mt-5 px-1 text-xl font-bold">
            {position ? "Da mais próxima para a mais distante" : "Praias de norte para sul"}
          </h2>
          {!position && (
            <p className="mt-1 px-1 text-sm text-muted-foreground">
              {locationHint ?? "Ativa a localização para ordenar as praias pela distância."}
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
                      {hydrated && rec && <RatingBadge rating={rec.rating} />}
                    </span>
                    <span className="mt-1 block text-sm font-medium text-muted-foreground">
                      {distance !== null ? formatDistance(distance) : beach.warning}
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
              <LocateFixed className="size-5 text-user-location" /> Perto de mim
            </button>
          </div>
        </div>
      )}

      <BeachSheet
        beach={selected}
        slot={slot}
        sea={sea}
        rec={selectedRow?.rec ?? null}
        distance={selectedRow?.distance ?? null}
        onClose={() => select(undefined)}
      />
    </main>
  );
}
