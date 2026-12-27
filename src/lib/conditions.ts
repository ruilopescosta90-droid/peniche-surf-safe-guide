import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { findTides, type SeaState, type TideEvent } from "./surf";

const LAT = 39.35;
const LON = -9.38;

const hourly = z.array(z.number().nullable());

const marineSchema = z.object({
  current: z.object({ time: z.string() }),
  hourly: z.object({
    time: z.array(z.string()),
    wave_height: hourly,
    wave_period: hourly,
    wave_direction: hourly,
    swell_wave_direction: hourly,
    sea_level_height_msl: hourly,
  }),
});

const windSchema = z.object({
  hourly: z.object({
    time: z.array(z.string()),
    wind_speed_10m: hourly,
    wind_direction_10m: hourly,
  }),
});

export interface UpcomingTide extends TideEvent {
  day: "Hoje" | "Amanhã";
}

export interface SlotConditions extends SeaState {
  /** Direction the swell comes from, in degrees. */
  swellDirection: number;
}

export interface Conditions {
  /** Local Peniche time of the reading, HH:MM. */
  updatedAt: string;
  /** ISO instant when this app fetched the forecast; not the model run time. */
  fetchedAt: string;
  /** Peniche date (YYYY-MM-DD) the first hour belongs to, so a stale reading can be spotted. */
  date: string;
  /** Today and tomorrow hour by hour, Peniche time: index 0 is today 00:00, index 47 is tomorrow 23:00. */
  hours: (SlotConditions | null)[];
  tides: UpcomingTide[];
}

export type ConditionsResult = { ok: true; data: Conditions } | { ok: false };

function at(series: (number | null)[], index: number): number | null {
  const value = series[index];
  return value === undefined ? null : value;
}

const FETCH_TIMEOUT_MS = 8_000;

async function fetchJson(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`forecast request failed: ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchConditions(): Promise<ConditionsResult> {
  try {
    const marineUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${LAT}&longitude=${LON}&current=wave_height&hourly=wave_height,wave_period,wave_direction,swell_wave_direction,sea_level_height_msl&timezone=Europe%2FLisbon&forecast_days=3`;
    const windUrl = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&hourly=wind_speed_10m,wind_direction_10m&timezone=Europe%2FLisbon&forecast_days=2`;
    const [marineJson, windJson] = await Promise.all([fetchJson(marineUrl), fetchJson(windUrl)]);
    const marine = marineSchema.parse(marineJson);
    const wind = windSchema.parse(windJson);

    // Both hourly series start at 00:00 today, Peniche time, so the index is the hour
    // (24 and up are tomorrow).
    // A single missing hour must not discard the other 47. Missing hours stay null so the
    // UI can say that slot is unavailable instead of inventing a value.
    const hours = Array.from({ length: 48 }, (_, hour): SlotConditions | null => {
      const waveHeight = at(marine.hourly.wave_height, hour);
      const wavePeriod = at(marine.hourly.wave_period, hour);
      const swellDirection =
        marine.hourly.swell_wave_direction[hour] ?? at(marine.hourly.wave_direction, hour);
      const windSpeed = at(wind.hourly.wind_speed_10m, hour);
      const windDirection = at(wind.hourly.wind_direction_10m, hour);
      if (
        waveHeight === null ||
        wavePeriod === null ||
        swellDirection === null ||
        windSpeed === null ||
        windDirection === null
      ) {
        return null;
      }
      return { waveHeight, wavePeriod, swellDirection, windSpeed, windDirection };
    });

    const nowClock = marine.current.time.slice(11, 16);
    const nowMinutes = Number(nowClock.slice(0, 2)) * 60 + Number(nowClock.slice(3, 5));
    const tides = findTides(marine.hourly.sea_level_height_msl)
      .filter((t) => t.minutes > nowMinutes && t.minutes < 2880)
      .slice(0, 4)
      .map((t): UpcomingTide => ({ ...t, day: t.minutes < 1440 ? "Hoje" : "Amanhã" }));

    const date = marine.hourly.time[0]?.slice(0, 10) ?? "";
    return {
      ok: true,
      data: { updatedAt: nowClock, fetchedAt: new Date().toISOString(), date, hours, tides },
    };
  } catch {
    return { ok: false };
  }
}

export const conditionsQuery = queryOptions({
  queryKey: ["conditions", "peniche"],
  queryFn: fetchConditions,
  // A failed result is data-shaped for the UI, but it must not be cached as a success.
  staleTime: (query) => (query.state.data?.ok ? 5 * 60 * 1000 : 0),
  refetchInterval: (query) => (query.state.data?.ok ? 10 * 60 * 1000 : false),
});
