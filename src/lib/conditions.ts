import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { findTides, type TideEvent } from "./surf";

const LAT = 39.35;
const LON = -9.38;

const marineSchema = z.object({
  current: z.object({
    time: z.string(),
    wave_height: z.number(),
    wave_period: z.number(),
    wave_direction: z.number(),
  }),
  hourly: z.object({
    time: z.array(z.string()),
    sea_level_height_msl: z.array(z.number().nullable()),
  }),
});

const windSchema = z.object({
  current: z.object({
    wind_speed_10m: z.number(),
    wind_direction_10m: z.number(),
    wind_gusts_10m: z.number(),
    temperature_2m: z.number(),
  }),
});

export interface UpcomingTide extends TideEvent {
  day: "Hoje" | "Amanhã";
}

export interface Conditions {
  /** Local Peniche time of the reading, HH:MM. */
  updatedAt: string;
  waveHeight: number;
  wavePeriod: number;
  waveDirection: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  airTemp: number;
  tides: UpcomingTide[];
}

export type ConditionsResult = { ok: true; data: Conditions } | { ok: false };

async function fetchConditions(): Promise<ConditionsResult> {
  try {
    const marineUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${LAT}&longitude=${LON}&current=wave_height,wave_period,wave_direction&hourly=sea_level_height_msl&timezone=Europe%2FLisbon&forecast_days=3`;
    const windUrl = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m,temperature_2m&timezone=Europe%2FLisbon`;
    const [marineRes, windRes] = await Promise.all([fetch(marineUrl), fetch(windUrl)]);
    if (!marineRes.ok || !windRes.ok) return { ok: false };
    const marine = marineSchema.parse(await marineRes.json());
    const wind = windSchema.parse(await windRes.json());

    // The hourly series starts at 00:00 today, Peniche time.
    const nowClock = marine.current.time.slice(11, 16);
    const nowMinutes = Number(nowClock.slice(0, 2)) * 60 + Number(nowClock.slice(3, 5));
    const levels = marine.hourly.sea_level_height_msl.filter((v): v is number => v !== null);
    const tides = findTides(levels)
      .filter((t) => t.minutes > nowMinutes && t.minutes < 2880)
      .slice(0, 4)
      .map((t): UpcomingTide => ({ ...t, day: t.minutes < 1440 ? "Hoje" : "Amanhã" }));

    return {
      ok: true,
      data: {
        updatedAt: nowClock,
        waveHeight: marine.current.wave_height,
        wavePeriod: marine.current.wave_period,
        waveDirection: marine.current.wave_direction,
        windSpeed: wind.current.wind_speed_10m,
        windDirection: wind.current.wind_direction_10m,
        windGusts: wind.current.wind_gusts_10m,
        airTemp: wind.current.temperature_2m,
        tides,
      },
    };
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
