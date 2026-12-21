import { describe, expect, it } from "vitest";

import { BEACHES, getBeach } from "@/lib/beaches";
import {
  distanceKm,
  findTides,
  formatDistance,
  nearestSlot,
  recommend,
  windFit,
} from "@/lib/surf";

function beach(id: string) {
  const b = getBeach(id);
  if (!b) throw new Error(`missing beach ${id}`);
  return b;
}

const SEA = { waveHeight: 1.6, wavePeriod: 10, windSpeed: 20 };
const DEG = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 } as const;

describe("wind rule", () => {
  it("has the 16 beaches of the council", () => {
    expect(BEACHES).toHaveLength(16);
    expect(new Set(BEACHES.map((b) => b.id)).size).toBe(16);
  });

  it("treats every wind the owner listed for a beach as favourable", () => {
    for (const b of BEACHES) {
      for (const w of b.favourableWinds) {
        expect(windFit(b, DEG[w], 20), `${b.name} ${w}`).toBe("favorável");
      }
    }
  });

  it("north wind favours Supertubos, Molhe Leste and Prainha, not Lagido or Cantinho", () => {
    for (const id of ["supertubos", "molhe-leste", "prainha", "consolacao", "porto-da-areia-sul"]) {
      expect(windFit(beach(id), 0, 20), id).toBe("favorável");
    }
    for (const id of ["lagido", "cantinho-da-baia", "gamboa", "belgas"]) {
      expect(windFit(beach(id), 0, 20), id).toBe("desfavorável");
    }
  });

  it("south wind favours Cantinho da Baía, Lagido and Belgas, not Supertubos", () => {
    for (const id of ["cantinho-da-baia", "lagido", "belgas", "porto-da-areia-norte"]) {
      expect(windFit(beach(id), 180, 20), id).toBe("favorável");
    }
    expect(windFit(beach("supertubos"), 180, 20)).toBe("desfavorável");
    expect(windFit(beach("molhe-leste"), 180, 20)).toBe("desfavorável");
  });

  it("east wind favours Porto Batel", () => {
    expect(windFit(beach("porto-batel"), 90, 20)).toBe("favorável");
    expect(windFit(beach("porto-batel"), 270, 20)).toBe("desfavorável");
  });
});

describe("recommendation", () => {
  it("rates a favoured beach with a clean medium swell as Ideal", () => {
    const r = recommend(beach("cantinho-da-baia"), { ...SEA, windDirection: 180 });
    expect(r.rating).toBe("Ideal");
    expect(r.level).toBe("Iniciante");
  });

  it("rates a very big sea as Difícil and Avançado", () => {
    const r = recommend(beach("supertubos"), { ...SEA, waveHeight: 4, windDirection: 0 });
    expect(r.rating).toBe("Difícil");
    expect(r.level).toBe("Avançado");
  });

  it("keeps Supertubos and Molhe Leste for experienced surfers", () => {
    expect(recommend(beach("supertubos"), { ...SEA, waveHeight: 0.8, windDirection: 0 }).level).toBe(
      "Avançado",
    );
    expect(recommend(beach("molhe-leste"), { ...SEA, windDirection: 0 }).level).toBe("Avançado");
  });

  it("rates strong wind from the wrong side as Difícil", () => {
    const r = recommend(beach("lagido"), { ...SEA, windSpeed: 35, windDirection: 0 });
    expect(r.rating).toBe("Difícil");
  });

  it("rates side wind as Médio", () => {
    const r = recommend(beach("supertubos"), { ...SEA, windDirection: 315 });
    expect(r.rating).toBe("Médio");
  });
});

describe("forecast slots", () => {
  it("picks the slot closest to the current time", () => {
    expect(nearestSlot(6)).toBe(8);
    expect(nearestSlot(9.5)).toBe(8);
    expect(nearestSlot(10.5)).toBe(12);
    expect(nearestSlot(13.9)).toBe(12);
    expect(nearestSlot(14.5)).toBe(16);
    expect(nearestSlot(23)).toBe(16);
  });
});

describe("distance", () => {
  it("measures the distance between two beaches in kilometres", () => {
    const km = distanceKm(beach("supertubos"), beach("consolacao"));
    expect(km).toBeGreaterThan(2);
    expect(km).toBeLessThan(2.3);
  });

  it("writes the distance the Portuguese way", () => {
    expect(formatDistance(1.84)).toBe("a 1,8 km de ti");
    expect(formatDistance(312.4)).toBe("a 312 km de ti");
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
