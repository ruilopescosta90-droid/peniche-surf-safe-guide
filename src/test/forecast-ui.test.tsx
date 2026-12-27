import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BathingCard } from "@/components/BathingCard";
import { BeachSheet } from "@/components/BeachSheet";
import { BathBadge, RatingBadge } from "@/components/RatingBadge";
import { conditionsQuery } from "@/lib/conditions";
import { I18nProvider } from "@/lib/i18n";
import { LANGS } from "@/lib/messages";
import { getBeach } from "@/lib/beaches";
import { lisbonClock, nearestHour } from "@/lib/surf";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...props }: { children: React.ReactNode }) => <a {...props}>{children}</a>,
}));

afterEach(() => vi.unstubAllGlobals());

const day = Array.from({ length: 72 }, (_, h) => {
  const d = h < 24 ? "23" : h < 48 ? "24" : "25";
  return `2026-12-${d}T${String(h % 24).padStart(2, "0")}:00`;
});
const series = (f: (h: number) => number) => day.map((_, h) => f(h));

function stubOpenMeteo(nullHour?: number) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const body = String(url).includes("marine-api")
        ? {
            current: { time: "2026-12-23T09:35" },
            hourly: {
              time: day,
              wave_height: series((h) => h / 10).map((v, h) => (h === nullHour ? null : v)),
              wave_period: series(() => 11),
              wave_direction: series(() => 300),
              swell_wave_direction: series(() => 290),
              sea_level_height_msl: series((h) => Math.sin(h / 2)),
            },
          }
        : {
            hourly: {
              time: day.slice(0, 48),
              wind_speed_10m: series((h) => h).slice(0, 48),
              wind_direction_10m: series(() => 45).slice(0, 48),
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
      data: { updatedAt: string; date: string; hours: { waveHeight: number; windSpeed: number }[] };
    }>;
    const result = await fn();
    expect(result.ok).toBe(true);
    expect(result.data.hours).toHaveLength(48);
    expect(result.data.date).toBe("2026-12-23");
    expect(result.data.updatedAt).toBe("09:35");
    const now = result.data.hours[nearestHour(lisbonClock(new Date("2026-12-23T09:35:00Z")))];
    expect(now?.waveHeight).toBeCloseTo(1.0);
    expect(result.data.hours[19]?.waveHeight).toBeCloseTo(1.9);
    expect(result.data.hours[19]?.windSpeed).toBe(19);
    // Tomorrow 08:00 is 24 + 8.
    expect(result.data.hours[24 + 8]?.waveHeight).toBeCloseTo(3.2);
    expect(result.data.hours[24 + 8]?.windSpeed).toBe(32);
  });
});

describe("beach card labels", () => {
  it("says Surf and Banho / Família apart, in every language", () => {
    // React separates text pieces with comment markers; the person never sees them.
    const html = (lang: (typeof LANGS)[number]) =>
      renderToString(
        <I18nProvider initial={lang}>
          <RatingBadge rating="Ideal" level="Avançado" />
          <RatingBadge rating="Sem onda" level="Avançado" />
          <BathBadge state="good" />
          <BathBadge state="caution" />
          <BathBadge state="danger" />
        </I18nProvider>,
      ).replace(/<!-- -->/g, "");
    const pt = html("pt");
    expect(pt).toContain("Surf para Avançado: Ideal");
    expect(pt).toContain("Sem onda para surf");
    expect(pt).not.toContain("Surf para Avançado: Sem onda");
    expect(pt).toContain("Banho / Família: Bom");
    expect(pt).toContain("Banho / Família: Precaução");
    expect(pt).toContain("Banho / Família: Perigoso");
    for (const lang of LANGS) {
      expect(html(lang)).not.toContain("undefined");
    }
  });
});

describe("APA card", () => {
  const card = (lang: (typeof LANGS)[number], beachId: string, date: string) =>
    renderToString(
      <I18nProvider initial={lang}>
        <BathingCard beachId={beachId} date={date} dayLabel="Hoje" />
      </I18nProvider>,
    ).replace(/<!-- -->/g, "");

  it("tells the truth for today: winter, so no lifeguard, in the season dates of 2026", () => {
    const html = card("pt", "supertubos", "2026-12-23");
    expect(html).toContain("Fora da época balnear: não há nadador-salvador assegurado.");
    expect(html).toContain("Época balnear 2026: de 1 de junho a 15 de setembro.");
    expect(html).toContain("Confirma sempre a bandeira do dia no mastro");
  });

  it("shows the lifeguard line in season and a careful line for unlisted beaches", () => {
    expect(card("pt", "molhe-leste", "2026-07-15")).toContain("com nadador-salvador");
    expect(card("pt", "belgas", "2026-07-15")).toContain("Não encontrámos esta praia");
  });

  it("links to the official APA pages, in all four languages", () => {
    for (const lang of LANGS) {
      const html = card(lang, "gamboa", "2026-07-15");
      expect(html, lang).toContain("https://apambiente.pt/agua/aguas-balneares");
      expect(html, lang).toContain("desaconselhamentos-e-interdicoes-da-pratica-balnear");
      expect(html, lang).not.toContain("undefined");
    }
  });
});

describe("resilient forecast", () => {
  it("keeps the other hours when one hour is null", async () => {
    stubOpenMeteo(12);
    const fn = conditionsQuery.queryFn as unknown as () => Promise<{
      ok: boolean;
      data: { hours: unknown[]; fetchedAt: string };
    }>;
    const result = await fn();
    expect(result.ok).toBe(true);
    expect(result.data.hours[12]).toBeNull();
    expect(result.data.hours[13]).not.toBeNull();
    expect(result.data.fetchedAt).toBeTruthy();
  });

  it("does not cache a failed forecast as a success", () => {
    const staleTime = conditionsQuery.staleTime as unknown as (query: {
      state: { data?: { ok: boolean } };
    }) => number;
    expect(staleTime({ state: { data: { ok: false } } })).toBe(0);
    expect(staleTime({ state: { data: { ok: true } } })).toBe(5 * 60 * 1000);
  });

  it("times out a hung forecast request", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url: string, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
          }),
      ),
    );
    const fn = conditionsQuery.queryFn as unknown as () => Promise<{ ok: boolean }>;
    const pending = fn();
    await vi.advanceTimersByTimeAsync(8_000);
    await expect(pending).resolves.toEqual({ ok: false });
    vi.useRealTimers();
  });

  it("shows a close button and retry in the beach sheet when forecast fails", () => {
    const beach = getBeach("supertubos");
    if (!beach) throw new Error("missing beach");
    render(
      <I18nProvider initial="pt">
        <BeachSheet
          beach={beach}
          whenLabel="Condições atuais"
          date="2026-12-27"
          dayLabel="Hoje"
          sea={null}
          rec={null}
          mode="surf"
          userLevel={null}
          bath={null}
          distance={null}
          onClose={() => undefined}
          onRetry={() => undefined}
        />
      </I18nProvider>,
    );
    expect(screen.getByLabelText("Fechar detalhe da praia")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Tentar outra vez" })).toBeTruthy();
  });
});
