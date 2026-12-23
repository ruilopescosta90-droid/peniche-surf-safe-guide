import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BathBadge, RatingBadge } from "@/components/RatingBadge";
import { conditionsQuery } from "@/lib/conditions";
import { I18nProvider } from "@/lib/i18n";
import { LANGS } from "@/lib/messages";
import { lisbonClock, nearestHour } from "@/lib/surf";

afterEach(() => vi.unstubAllGlobals());

const day = Array.from({ length: 24 }, (_, h) => `2026-12-23T${String(h).padStart(2, "0")}:00`);
const series = (f: (h: number) => number) => day.map((_, h) => f(h));

function stubOpenMeteo() {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const body = String(url).includes("marine-api")
        ? {
            current: { time: "2026-12-23T09:35" },
            hourly: {
              time: day,
              wave_height: series((h) => h / 10),
              wave_period: series(() => 11),
              wave_direction: series(() => 300),
              swell_wave_direction: series(() => 290),
              sea_level_height_msl: series((h) => Math.sin(h / 2)),
            },
          }
        : {
            hourly: {
              time: day,
              wind_speed_10m: series((h) => h),
              wind_direction_10m: series(() => 45),
            },
          };
      return { ok: true, json: async () => body } as Response;
    }),
  );
}

describe("forecast data", () => {
  it('gives one reading per hour, so "Agora" and 08/12/16/19 each find theirs', async () => {
    stubOpenMeteo();
    const fn = conditionsQuery.queryFn as unknown as () => Promise<{
      ok: boolean;
      data: { updatedAt: string; hours: { waveHeight: number; windSpeed: number }[] };
    }>;
    const result = await fn();
    expect(result.ok).toBe(true);
    expect(result.data.hours).toHaveLength(24);
    expect(result.data.updatedAt).toBe("09:35");
    const now = result.data.hours[nearestHour(lisbonClock(new Date("2026-12-23T09:35:00Z")))];
    expect(now?.waveHeight).toBeCloseTo(1.0);
    expect(result.data.hours[19]?.waveHeight).toBeCloseTo(1.9);
    expect(result.data.hours[19]?.windSpeed).toBe(19);
  });
});

describe("beach card labels", () => {
  it("says Surf and Banho / Família apart, in every language", () => {
    // React separates text pieces with comment markers; the person never sees them.
    const html = (lang: (typeof LANGS)[number]) =>
      renderToString(
        <I18nProvider initial={lang}>
          <RatingBadge rating="Ideal" />
          <BathBadge state="calm" />
          <BathBadge state="currents" />
          <BathBadge state="rough" />
        </I18nProvider>,
      ).replace(/<!-- -->/g, "");
    const pt = html("pt");
    expect(pt).toContain("Surf: Ideal");
    expect(pt).toContain("Banho / Família: Mar Calmo");
    expect(pt).toContain("Banho / Família: Atenção às Correntes");
    expect(pt).toContain("Banho / Família: Mar Agitado / Perigoso");
    for (const lang of LANGS) {
      expect(html(lang)).not.toContain("undefined");
    }
  });
});
