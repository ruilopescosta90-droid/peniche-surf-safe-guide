// Surf recommendation rules for the Peniche beaches. Pure functions, no I/O.

export type Rating = "Ideal" | "Médio" | "Difícil" | "Evitar" | "Fraco";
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
  reason: ReasonKey;
}

export type ReasonKey =
  | "aboveLevel"
  | "tooBig"
  | "tooSmall"
  | "strongBadWind"
  | "lightWind"
  | "favourableWind"
  | "badWind"
  | "sideWind"
  | "poorSea";

/** Index of the 45-degree compass sector a direction falls in: 0 = north, clockwise. */
export function sectorIndex(deg: number): number {
  const normalised = ((deg % 360) + 360) % 360;
  return Math.round(normalised / 45) % 8;
}

/** Smallest angle between two compass directions, 0 to 180. */
export function angleDiff(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
}

const LIGHT_WIND_KMH = 8;
const STRONG_WIND_KMH = 25;

/**
 * Provisional product thresholds, not official safety rules.
 * TODO: validate exposure factors and thresholds with local lifeguards/surf schools.
 */
export const SURF_THRESHOLDS = {
  tooSmallLocalM: 0.3,
  idealMinLocalM: 0.5,
  idealMaxLocalM: 2.5,
  tooBigLocalM: 3,
  idealMinPeriodS: 7,
} as const;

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

export function recommend(
  profile: BeachProfile,
  sea: SeaState,
  userLevel?: Level | null,
): Recommendation {
  const localWaveHeight = Math.round(sea.waveHeight * profile.exposure * 10) / 10;
  const fit = windFit(profile, sea.windDirection, sea.windSpeed);
  const level = levelFor(localWaveHeight, profile.minLevel);

  let rating: Rating;
  let reason: ReasonKey;
  if (localWaveHeight < SURF_THRESHOLDS.tooSmallLocalM) {
    // Too small is disappointing, not dangerous: keep it distinct from "Difícil".
    rating = "Fraco";
    reason = "tooSmall";
  } else if (userLevel && LEVELS.indexOf(userLevel) < LEVELS.indexOf(level)) {
    rating = "Evitar";
    reason = "aboveLevel";
  } else if (localWaveHeight > SURF_THRESHOLDS.tooBigLocalM) {
    rating = "Difícil";
    reason = "tooBig";
  } else if (fit === "desfavorável" && sea.windSpeed >= STRONG_WIND_KMH) {
    rating = "Difícil";
    reason = "strongBadWind";
  } else if (
    fit === "favorável" &&
    localWaveHeight >= SURF_THRESHOLDS.idealMinLocalM &&
    localWaveHeight <= SURF_THRESHOLDS.idealMaxLocalM &&
    sea.wavePeriod >= SURF_THRESHOLDS.idealMinPeriodS
  ) {
    rating = "Ideal";
    reason = sea.windSpeed < LIGHT_WIND_KMH ? "lightWind" : "favourableWind";
  } else {
    rating = "Médio";
    reason = fit === "desfavorável" ? "badWind" : fit === "neutro" ? "sideWind" : "poorSea";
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
export function findTides(levels: readonly (number | null)[]): TideEvent[] {
  const events: TideEvent[] = [];
  for (let i = 1; i < levels.length - 1; i++) {
    const a = levels[i - 1];
    const b = levels[i];
    const c = levels[i + 1];
    if (
      a === undefined ||
      a === null ||
      b === undefined ||
      b === null ||
      c === undefined ||
      c === null
    )
      continue;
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

export type BathState = "good" | "caution" | "avoid" | "danger";
export type BathingCover = "guarded" | "unguarded" | "outOfSeason" | "notListed";
export type BathReasonKey = "localEstimate" | "longPeriod" | "strongWind" | "rockyBottom" | "cover";

export interface BathAssessment {
  state: BathState;
  localWaveHeight: number;
  reasons: BathReasonKey[];
}

/**
 * Provisional, conservative product thresholds, not official bathing rules.
 * TODO: validate with local lifeguards and the APA/local authority before promotion.
 * Exposure is a hand estimate, so the local height is an estimate, never a measurement.
 */
export const BATH_THRESHOLDS = {
  cautionLocalM: 0.4,
  cautionPeriodLocalM: 0.3,
  longPeriodS: 11,
  avoidLocalM: 0.8,
  avoidPeriodLocalM: 0.6,
  avoidPeriodS: 10,
  dangerLocalM: 1.2,
  dangerPeriodLocalM: 0.9,
  rockyAvoidLocalM: 0.6,
  rockyDangerLocalM: 0.8,
  cautionWindKmh: 25,
  avoidWindKmh: 40,
} as const;

const BATH_ORDER: BathState[] = ["good", "caution", "avoid", "danger"];

function atLeast(current: BathState, minimum: BathState): BathState {
  return BATH_ORDER.indexOf(current) >= BATH_ORDER.indexOf(minimum) ? current : minimum;
}

/** Swimming verdict for one beach, using its estimated local height and lifeguard cover. */
export function bathAssessment(
  profile: BeachProfile & { bottom?: Bottom },
  sea: SeaState,
  cover: BathingCover,
): BathAssessment {
  const localWaveHeight = Math.round(sea.waveHeight * profile.exposure * 10) / 10;
  const reasons: BathReasonKey[] = ["localEstimate"];
  let state: BathState = "good";

  if (sea.wavePeriod >= BATH_THRESHOLDS.longPeriodS) reasons.push("longPeriod");
  if (sea.windSpeed >= BATH_THRESHOLDS.cautionWindKmh) reasons.push("strongWind");
  if (profile.bottom && profile.bottom !== "Areia") reasons.push("rockyBottom");
  if (cover !== "guarded") reasons.push("cover");

  if (
    localWaveHeight >= BATH_THRESHOLDS.cautionLocalM ||
    (localWaveHeight >= BATH_THRESHOLDS.cautionPeriodLocalM &&
      sea.wavePeriod >= BATH_THRESHOLDS.longPeriodS) ||
    sea.windSpeed >= BATH_THRESHOLDS.cautionWindKmh ||
    cover !== "guarded"
  ) {
    state = atLeast(state, "caution");
  }
  if (
    localWaveHeight >= BATH_THRESHOLDS.avoidLocalM ||
    (localWaveHeight >= BATH_THRESHOLDS.avoidPeriodLocalM &&
      sea.wavePeriod >= BATH_THRESHOLDS.avoidPeriodS) ||
    sea.windSpeed >= BATH_THRESHOLDS.avoidWindKmh ||
    (profile.bottom !== undefined &&
      profile.bottom !== "Areia" &&
      localWaveHeight >= BATH_THRESHOLDS.rockyAvoidLocalM)
  ) {
    state = atLeast(state, "avoid");
  }
  if (
    localWaveHeight >= BATH_THRESHOLDS.dangerLocalM ||
    (localWaveHeight >= BATH_THRESHOLDS.dangerPeriodLocalM &&
      sea.wavePeriod >= BATH_THRESHOLDS.avoidPeriodS) ||
    (profile.bottom !== undefined &&
      profile.bottom !== "Areia" &&
      localWaveHeight >= BATH_THRESHOLDS.rockyDangerLocalM) ||
    (cover !== "guarded" && localWaveHeight >= 1)
  ) {
    state = "danger";
  }

  return { state, localWaveHeight, reasons };
}

/** Fixed forecast times of the day, Peniche time; "Agora" is the absence of one. */
export const SLOTS = [8, 12, 16, 19] as const;
export type Slot = (typeof SLOTS)[number];

export function slotLabel(slot: Slot): string {
  return `${String(slot).padStart(2, "0")}:00`;
}

/** Current time in Peniche (Europe/Lisbon) as HH:MM. */
export function lisbonClock(now: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Lisbon",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
}

/** Today's date in Peniche (Europe/Lisbon) as YYYY-MM-DD. */
export function lisbonDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Lisbon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** A YYYY-MM-DD date moved by a number of days. */
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const moved = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + days));
  return moved.toISOString().slice(0, 10);
}

/** The hour of today's hourly forecast closest to an HH:MM clock time. */
export function nearestHour(clock: string): number {
  const hours = Number(clock.slice(0, 2)) + Number(clock.slice(3, 5)) / 60;
  return Number.isFinite(hours) ? Math.min(23, Math.max(0, Math.round(hours))) : 12;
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

export type Decimal = "," | ".";

export function formatNumber(value: number, decimal: Decimal): string {
  return value.toFixed(1).replace(".", decimal);
}

/** Kilometres with one decimal, whole kilometres from 100 km up. */
export function formatKm(km: number, decimal: Decimal): string {
  return km >= 100 ? String(Math.round(km)) : formatNumber(km, decimal);
}
