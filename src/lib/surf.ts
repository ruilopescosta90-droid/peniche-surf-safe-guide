// Surf recommendation rules for the Peniche beaches. Pure functions, no I/O.

export type Rating = "Ideal" | "Médio" | "Difícil";
export type Level = "Iniciante" | "Intermédio" | "Avançado";
export type WindFit = "favorável" | "neutro" | "desfavorável";
export type Bottom = "Areia" | "Rocha" | "Areia e rocha";

/** Compass sectors as the owner writes them (W = Oeste). */
export type Sector = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";

const SECTOR_DEG: Record<Sector, number> = {
  N: 0,
  NE: 45,
  E: 90,
  SE: 135,
  S: 180,
  SW: 225,
  W: 270,
  NW: 315,
};

export interface BeachProfile {
  /** Directions the wind should blow FROM for this beach to work best. */
  favourableWinds: Sector[];
  /** Share of the open-sea wave height that reaches the beach (0 to 1). */
  exposure: number;
  /** Lowest level this beach suits, whatever the sea is doing. */
  minLevel: Level;
}

export interface SeaState {
  waveHeight: number;
  wavePeriod: number;
  windSpeed: number;
  windDirection: number;
}

export interface Recommendation {
  rating: Rating;
  level: Level;
  windFit: WindFit;
  localWaveHeight: number;
  reason: string;
}

const SECTORS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"] as const;
const SECTOR_NAMES = [
  "Norte",
  "Nordeste",
  "Este",
  "Sudeste",
  "Sul",
  "Sudoeste",
  "Oeste",
  "Noroeste",
] as const;

function sectorIndex(deg: number): number {
  const normalised = ((deg % 360) + 360) % 360;
  return Math.round(normalised / 45) % 8;
}

export function compassShort(deg: number): string {
  return SECTORS[sectorIndex(deg)] ?? "N";
}

export function compassName(deg: number): string {
  return SECTOR_NAMES[sectorIndex(deg)] ?? "Norte";
}

/** Smallest angle between two compass directions, 0 to 180. */
export function angleDiff(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
}

const LIGHT_WIND_KMH = 8;
const STRONG_WIND_KMH = 25;

export function windFit(profile: BeachProfile, windDirection: number, windSpeed: number): WindFit {
  if (windSpeed < LIGHT_WIND_KMH) return "favorável";
  const diff = Math.min(
    ...profile.favourableWinds.map((w) => angleDiff(SECTOR_DEG[w], windDirection)),
  );
  if (diff <= 22.5) return "favorável";
  if (diff >= 90) return "desfavorável";
  return "neutro";
}

const LEVELS: Level[] = ["Iniciante", "Intermédio", "Avançado"];

function levelFor(localWave: number, minLevel: Level): Level {
  const bySea: Level = localWave < 1 ? "Iniciante" : localWave < 2 ? "Intermédio" : "Avançado";
  return LEVELS.indexOf(bySea) >= LEVELS.indexOf(minLevel) ? bySea : minLevel;
}

export function recommend(profile: BeachProfile, sea: SeaState): Recommendation {
  const localWaveHeight = Math.round(sea.waveHeight * profile.exposure * 10) / 10;
  const fit = windFit(profile, sea.windDirection, sea.windSpeed);
  const level = levelFor(localWaveHeight, profile.minLevel);

  let rating: Rating;
  let reason: string;
  if (localWaveHeight > 3) {
    rating = "Difícil";
    reason = "Mar muito grande. Só para surfistas experientes.";
  } else if (localWaveHeight < 0.3) {
    rating = "Difícil";
    reason = "Ondas demasiado pequenas para surfar.";
  } else if (fit === "desfavorável" && sea.windSpeed >= STRONG_WIND_KMH) {
    rating = "Difícil";
    reason = "Vento forte e de má direção. Mar desorganizado.";
  } else if (
    fit === "favorável" &&
    localWaveHeight >= 0.5 &&
    localWaveHeight <= 2.5 &&
    sea.wavePeriod >= 7
  ) {
    rating = "Ideal";
    reason =
      sea.windSpeed < LIGHT_WIND_KMH
        ? "Vento fraco e ondas limpas."
        : `Vento de ${compassName(sea.windDirection)} favorece esta praia.`;
  } else {
    rating = "Médio";
    reason =
      fit === "desfavorável"
        ? "Vento de má direção para esta praia."
        : fit === "neutro"
          ? "Vento lateral. Condições aceitáveis."
          : "Vento bom, mas o mar não está no ponto.";
  }

  return { rating, level, windFit: fit, localWaveHeight, reason };
}

export interface TideEvent {
  type: "Preia-mar" | "Baixa-mar";
  /** Minutes since the first hour of the series. */
  minutes: number;
  height: number;
}

/** Finds high and low tides in an hourly sea-level series, refined between the hours. */
export function findTides(levels: number[]): TideEvent[] {
  const events: TideEvent[] = [];
  for (let i = 1; i < levels.length - 1; i++) {
    const a = levels[i - 1];
    const b = levels[i];
    const c = levels[i + 1];
    if (a === undefined || b === undefined || c === undefined) continue;
    const isHigh = b > a && b >= c;
    const isLow = b < a && b <= c;
    if (!isHigh && !isLow) continue;
    const curve = a - 2 * b + c;
    const offset = curve === 0 ? 0 : (0.5 * (a - c)) / curve;
    const height = b - 0.25 * (a - c) * offset;
    events.push({
      type: isHigh ? "Preia-mar" : "Baixa-mar",
      minutes: Math.round((i + offset) * 60),
      height: Math.round(height * 10) / 10,
    });
  }
  return events;
}

export function formatClock(minutes: number): string {
  const inDay = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(inDay / 60);
  const m = inDay % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export const SLOTS = [8, 12, 16] as const;
export type Slot = (typeof SLOTS)[number];

export function slotLabel(slot: Slot): string {
  return `${String(slot).padStart(2, "0")}:00`;
}

/** The forecast slot closest to a time of day given in hours (14.5 = 14:30). */
export function nearestSlot(hour: number): Slot {
  let best: Slot = 8;
  for (const slot of SLOTS) {
    if (Math.abs(slot - hour) < Math.abs(best - hour)) best = slot;
  }
  return best;
}

export interface LatLon {
  lat: number;
  lon: number;
}

/** Straight-line distance in kilometres. */
export function distanceKm(a: LatLon, b: LatLon): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function formatDistance(km: number): string {
  const text = km >= 100 ? String(Math.round(km)) : km.toFixed(1).replace(".", ",");
  return `a ${text} km de ti`;
}

export function formatNumber(value: number): string {
  return value.toFixed(1).replace(".", ",");
}
