// Official bathing-water facts for Peniche, from the APA (Agência Portuguesa do Ambiente).
// Source: Portaria n.º 204-A/2026/1, de 30 de abril, anexo I (águas balneares costeiras,
// continente, ARH Tejo e Oeste, concelho de Peniche).
//
// These facts do not change hour by hour: the season is fixed for the whole year and the
// lifeguard cover is "qualified" per water for that season. What changes is the DAY, so the
// status below is worked out for the date of the forecast the person is looking at.
//
// Not included on purpose: the daily flag (Portugal has no official source for it) and the
// water-quality class (the APA publishes it per water; the card links to it instead).

export const APA_YEAR = 2026;

export const APA_LINKS = {
  water: "https://apambiente.pt/agua/aguas-balneares",
  restrictions: "https://apambiente.pt/apa/desaconselhamentos-e-interdicoes-da-pratica-balnear",
} as const;

export interface ApaWater {
  /** Code of the bathing water in the portaria. */
  code: string;
  /** Name of the bathing water in the portaria. */
  name: string;
  /** First day of the bathing season, MM-DD. */
  seasonStart: string;
  /** Last day of the bathing season, MM-DD. */
  seasonEnd: string;
  /** Qualified as "praia de banhos": lifeguard cover is assured during the season. */
  lifeguard: boolean;
}

const SEASON = { seasonStart: "06-01", seasonEnd: "09-15" } as const;

/**
 * The beaches of the app that are an official bathing water in Peniche, by beach id.
 * Beaches not listed here are not on the APA list for 2026.
 */
export const APA_WATERS: Record<string, ApaWater> = {
  "baleal-norte": { code: "PTCW2T", name: "Baleal Norte", lifeguard: true, ...SEASON },
  prainha: { code: "PTCF8L", name: "Baleal Sul", lifeguard: true, ...SEASON },
  "cova-da-alfarroba": { code: "PTCE2C", name: "Cova da Alfarroba", lifeguard: true, ...SEASON },
  gamboa: { code: "PTCV7M", name: "Gambôa", lifeguard: true, ...SEASON },
  "porto-da-areia-sul": { code: "PTCD3U", name: "Porto da Areia Sul", lifeguard: false, ...SEASON },
  "molhe-leste": { code: "PTCX8H", name: "Molhe Leste", lifeguard: true, ...SEASON },
  supertubos: { code: "PTCF2K", name: "Medão-Supertubos", lifeguard: true, ...SEASON },
  consolacao: { code: "PTCP2J", name: "Consolação", lifeguard: true, ...SEASON },
};

export type BathingStatus =
  | { kind: "guarded"; water: ApaWater }
  | { kind: "unguarded"; water: ApaWater }
  | { kind: "outOfSeason"; water: ApaWater }
  | { kind: "notListed" };

/** Status of a beach on a Peniche day (YYYY-MM-DD). The season repeats by month and day. */
export function bathingStatus(beachId: string, isoDate: string): BathingStatus {
  const water = APA_WATERS[beachId];
  if (!water) return { kind: "notListed" };
  const monthDay = isoDate.slice(5, 10);
  const inSeason = monthDay >= water.seasonStart && monthDay <= water.seasonEnd;
  if (!inSeason) return { kind: "outOfSeason", water };
  return { kind: water.lifeguard ? "guarded" : "unguarded", water };
}

/** "1 de junho" / "June 1": a season date written for a language. */
export function seasonDate(monthDay: string, htmlLang: string): string {
  const [m, d] = monthDay.split("-").map(Number);
  return new Intl.DateTimeFormat(htmlLang, {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(APA_YEAR, (m ?? 1) - 1, d ?? 1)));
}
