import type { Beach } from "./beaches";
import type { Lang, Localized } from "./messages";
import type {
  BathAssessment,
  BathShelter,
  BathState,
  BathingCover,
  Level,
  Rating,
  Recommendation,
  SurfSpotKind,
} from "./surf";

export type ManualMode = "surf" | "banho";
export type FeedbackStatus = "new" | "reviewed" | "done";

export interface BeachContentOverride {
  beachId: string;
  name?: string | null;
  warning?: Partial<Localized> | null;
  surfKind?: SurfSpotKind | null;
  minLevel?: Level | null;
  surfExposure?: number | null;
  bathExposure?: number | null;
  bathShelter?: BathShelter | null;
  needsReview?: boolean | null;
  updatedAt?: string | null;
}

export interface ManualAssessment {
  id: string;
  beachId: string;
  mode: ManualMode;
  surfRating?: Rating | null;
  surfLevel?: Level | null;
  bathState?: BathState | null;
  note: Partial<Localized>;
  justification?: string | null;
  authorLabel: string;
  startsAt: string;
  expiresAt: string;
  createdAt: string;
  revokedAt?: string | null;
}

export interface PublicContent {
  beaches: BeachContentOverride[];
  manual: ManualAssessment[];
  settings: {
    contactEmail?: string | null;
    legalOwner?: string | null;
  } | null;
}

export const EMPTY_PUBLIC_CONTENT: PublicContent = { beaches: [], manual: [], settings: null };

const LEVELS: Level[] = ["Iniciante", "Intermédio", "Avançado"];
const BATH_ORDER: BathState[] = ["good", "caution", "avoid", "danger"];
const SURF_ORDER: Rating[] = ["Sem onda", "Fraco", "Evitar", "Difícil", "Médio", "Ideal"];

function cleanText(value: string | null | undefined, max: number): string | undefined {
  const text = value?.trim();
  return text ? text.slice(0, max) : undefined;
}

function clamp01(value: number | null | undefined): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(1, Math.max(0, value))
    : undefined;
}

/** Merge an admin override over the code defaults; empty/invalid DB values never erase fallback. */
export function mergeBeachContent(beach: Beach, override?: BeachContentOverride | null): Beach {
  if (!override || override.beachId !== beach.id) return beach;
  const warning = { ...beach.warning };
  (Object.keys(warning) as Lang[]).forEach((lang) => {
    const text = cleanText(override.warning?.[lang], 600);
    if (text) warning[lang] = text;
  });
  const surfKind = override.surfKind ?? beach.surfKind;
  return {
    ...beach,
    name: cleanText(override.name, 120) ?? beach.name,
    warning,
    surfKind,
    minLevel: override.minLevel ?? beach.minLevel,
    surfExposure: surfKind === "none" ? 0 : (clamp01(override.surfExposure) ?? beach.surfExposure),
    bathExposure: clamp01(override.bathExposure) ?? beach.bathExposure,
    bathShelter: override.bathShelter ?? beach.bathShelter,
  };
}

export function mergeBeaches(beaches: Beach[], overrides: BeachContentOverride[]): Beach[] {
  const byId = new Map(overrides.map((o) => [o.beachId, o]));
  return beaches.map((beach) => mergeBeachContent(beach, byId.get(beach.id)));
}

export function isManualActive(manual: ManualAssessment, now = new Date()): boolean {
  const t = now.getTime();
  return !manual.revokedAt && Date.parse(manual.startsAt) <= t && t < Date.parse(manual.expiresAt);
}

export function activeManualFor(
  manuals: ManualAssessment[],
  beachId: string,
  mode: ManualMode,
  now = new Date(),
): ManualAssessment | null {
  return (
    manuals
      .filter((m) => m.beachId === beachId && m.mode === mode && isManualActive(m, now))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0] ?? null
  );
}

function capSurf(rating: Rating, cap: Rating): Rating {
  return SURF_ORDER.indexOf(rating) > SURF_ORDER.indexOf(cap) ? cap : rating;
}

/**
 * Manual surf opinion can correct the automatic one, but cannot invent an
 * Ideal at a conditional/no-wave spot, and cannot upgrade a user who is
 * below the required level.
 */
export function applyManualSurf(
  beach: Beach,
  automatic: Recommendation,
  manual: ManualAssessment | null,
  userLevel: Level | null,
): Recommendation {
  if (!manual?.surfRating) return automatic;
  let rating = manual.surfRating;
  const level = manual.surfLevel ?? automatic.level;
  if (beach.surfKind === "none") {
    rating = manual.justification?.trim() ? capSurf(rating, "Médio") : "Sem onda";
  } else if (beach.surfKind === "conditional") {
    rating = capSurf(rating, "Médio");
  }
  if (userLevel && LEVELS.indexOf(userLevel) < LEVELS.indexOf(level) && rating !== "Sem onda") {
    rating = "Evitar";
  }
  return { ...automatic, rating, level };
}

function bathAtLeast(state: BathState, minimum: BathState): BathState {
  return BATH_ORDER.indexOf(state) >= BATH_ORDER.indexOf(minimum) ? state : minimum;
}

/**
 * Manual bathing opinion may always make the verdict more cautious. It may
 * improve it only one step, never to "good" without assured lifeguard cover,
 * and never from danger straight to caution/good. It never means "safe".
 */
export function applyManualBath(
  automatic: BathAssessment,
  manual: ManualAssessment | null,
  cover: BathingCover,
): BathAssessment {
  if (!manual?.bathState) return automatic;
  let state = manual.bathState;
  const autoIndex = BATH_ORDER.indexOf(automatic.state);
  const manualIndex = BATH_ORDER.indexOf(state);
  if (manualIndex < autoIndex - 1) {
    state = BATH_ORDER[autoIndex - 1] ?? automatic.state;
  }
  if (cover !== "guarded") state = bathAtLeast(state, "caution");
  if (automatic.state === "danger") state = bathAtLeast(state, "avoid");
  return { ...automatic, state };
}

export function manualNote(manual: ManualAssessment, lang: Lang): string {
  return (
    cleanText(manual.note[lang], 280) ??
    cleanText(manual.note.pt, 280) ??
    cleanText(manual.note.en, 280) ??
    ""
  );
}

export function isExpiringSoon(manual: ManualAssessment, now = new Date()): boolean {
  const remaining = Date.parse(manual.expiresAt) - now.getTime();
  return isManualActive(manual, now) && remaining <= 6 * 60 * 60 * 1000;
}
