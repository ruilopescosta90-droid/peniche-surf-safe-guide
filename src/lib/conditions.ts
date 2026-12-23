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
  /** Peniche date (YYYY-MM-DD) the first hour belongs to, so a stale reading can be spotted. */
  date: string;
  /** Today and tomorrow hour by hour, Peniche time: index 0 is today 00:00, index 47 is tomorrow 23:00. */
  hours: SlotConditions[];
  tides: UpcomingTide[];
}

export type ConditionsResult = { ok: true; data: Conditions } | { ok: false };

function at(series: (number | null)[], index: number): number {
  const value = series[index];
  if (value === null || value === undefined) throw new Error("missing forecast value");
  return value;
}

async function fetchConditions(): Promise<ConditionsResult> {
  try {
    const marineUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${LAT}&longitude=${LON}&current=wave_height&hourly=wave_height,wave_period,wave_direction,swell_wave_direction,sea_level_height_msl&timezone=Europe%2FLisbon&forecast_days=3`;
    const windUrl = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&hourly=wind_speed_10m,wind_direction_10m&timezone=Europe%2FLisbon&forecast_days=2`;
    const [marineRes, windRes] = await Promise.all([fetch(marineUrl), fetch(windUrl)]);
    if (!marineRes.ok || !windRes.ok) return { ok: false };
    const marine = marineSchema.parse(await marineRes.json());
    const wind = windSchema.parse(await windRes.json());

    // Both hourly series start at 00:00 today, Peniche time, so the index is the hour
    // (24 and up are tomorrow).
    const hours = Array.from({ length: 48 }, (_, hour): SlotConditions => ({
      waveHeight: at(marine.hourly.wave_height, hour),
      wavePeriod: at(marine.hourly.wave_period, hour),
      swellDirection:
        marine.hourly.swell_wave_direction[hour] ?? at(marine.hourly.wave_direction, hour),
      windSpeed: at(wind.hourly.wind_speed_10m, hour),
      windDirection: at(wind.hourly.wind_direction_10m, hour),
    }));

    const nowClock = marine.current.time.slice(11, 16);
    const nowMinutes = Number(nowClock.slice(0, 2)) * 60 + Number(nowClock.slice(3, 5));
    const levels = marine.hourly.sea_level_height_msl.filter((v): v is number => v !== null);
    const tides = findTides(levels)
      .filter((t) => t.minutes > nowMinutes && t.minutes < 2880)
      .slice(0, 4)
      .map((t): UpcomingTide => ({ ...t, day: t.minutes < 1440 ? "Hoje" : "Amanhã" }));

    const date = marine.hourly.time[0]?.slice(0, 10) ?? "";
    return { ok: true, data: { updatedAt: nowClock, date, hours, tides } };
  } catch {
    return { ok: false };
  }
}

export const conditionsQuery = queryOptions({
  queryKey: ["conditions", "peniche"],
  queryFn: fetchConditions,
  staleTime: 5 * 60 * 1000,
  refetchInterval: 10 * 60 * 1000,
});
