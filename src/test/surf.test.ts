import { describe, expect, it } from "vitest";

import { BEACHES, getBeach } from "@/lib/beaches";
import { findTides, recommend, windFit } from "@/lib/surf";

function beach(id: string) {
  const b = getBeach(id);
  if (!b) throw new Error(`missing beach ${id}`);
  return b;
}

describe("wind rule", () => {
  it("north wind favours Supertubos and Molhe Leste", () => {
    expect(windFit(beach("supertubos"), 0, 20)).toBe("favorável");
    expect(windFit(beach("molhe-leste"), 0, 20)).toBe("favorável");
    expect(windFit(beach("cantinho-da-baia"), 0, 20)).toBe("desfavorável");
    expect(windFit(beach("lagido"), 0, 20)).toBe("desfavorável");
  });

  it("south wind favours Cantinho da Baía and Lagido", () => {
    expect(windFit(beach("cantinho-da-baia"), 180, 20)).toBe("favorável");
    expect(windFit(beach("lagido"), 180, 20)).toBe("favorável");
    expect(windFit(beach("supertubos"), 180, 20)).toBe("desfavorável");
    expect(windFit(beach("molhe-leste"), 180, 20)).toBe("desfavorável");
  });
});

describe("recommendation", () => {
  it("lists the six Peniche beaches", () => {
    expect(BEACHES.map((b) => b.name)).toEqual([
      "Supertubos",
      "Cantinho da Baía",
      "Lagido",
      "Molhe Leste",
      "Consolação",
      "Porto Batel",
    ]);
  });

  it("rates a favoured beach with a clean medium swell as Ideal", () => {
    const r = recommend(beach("cantinho-da-baia"), {
      waveHeight: 1.6,
      wavePeriod: 10,
      windSpeed: 15,
      windDirection: 180,
    });
    expect(r.rating).toBe("Ideal");
    expect(r.level).toBe("Iniciante");
  });

  it("rates a very big sea as Difícil and Avançado", () => {
    const r = recommend(beach("supertubos"), {
      waveHeight: 4,
      wavePeriod: 12,
      windSpeed: 15,
      windDirection: 0,
    });
    expect(r.rating).toBe("Difícil");
    expect(r.level).toBe("Avançado");
  });

  it("rates strong wind from the wrong side as Difícil", () => {
    const r = recommend(beach("lagido"), {
      waveHeight: 1.5,
      wavePeriod: 9,
      windSpeed: 35,
      windDirection: 0,
    });
    expect(r.rating).toBe("Difícil");
  });

  it("rates side wind as Médio", () => {
    const r = recommend(beach("molhe-leste"), {
      waveHeight: 2,
      wavePeriod: 9,
      windSpeed: 18,
      windDirection: 90,
    });
    expect(r.rating).toBe("Médio");
  });
});

describe("tides", () => {
  it("finds the high and low tide in an hourly series", () => {
    const levels = Array.from({ length: 14 }, (_, h) => Math.sin(((h - 0.5) / 12.4) * 2 * Math.PI));
    const tides = findTides(levels);
    expect(tides.map((t) => t.type)).toEqual(["Preia-mar", "Baixa-mar"]);
    expect(Math.abs((tides[0]?.minutes ?? 0) - 216)).toBeLessThanOrEqual(6);
  });
});
