import { describe, expect, it } from "vitest";

import { BEACHES, getBeach } from "@/lib/beaches";
import { APA_WATERS, bathingStatus, seasonDate } from "@/lib/bathing";
import { detectLang, MESSAGES } from "@/lib/messages";
import { CATEGORIES, SERVICES } from "@/lib/partners";
import {
  addDays,
  bathAssessment,
  distanceKm,
  findTides,
  formatKm,
  lisbonClock,
  lisbonDate,
  nearestHour,
  recommend,
  SLOTS,
  swellDirectionFactor,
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

  it("never rates Supertubos as Ideal for a beginner", () => {
    const r = recommend(
      beach("supertubos"),
      { waveHeight: 1.6, wavePeriod: 12, windSpeed: 10, windDirection: 0 },
      "Iniciante",
    );
    expect(r.rating).toBe("Evitar");
    expect(r.reason).toBe("aboveLevel");
  });

  it("calls a tiny sea Fraco, not dangerous", () => {
    const r = recommend(
      beach("cantinho-da-baia"),
      { waveHeight: 0.4, wavePeriod: 8, windSpeed: 5, windDirection: 180 },
      "Iniciante",
    );
    expect(r.rating).toBe("Fraco");
    expect(r.reason).toBe("tooSmall");
  });

  it("keeps Supertubos and Molhe Leste for experienced surfers", () => {
    expect(
      recommend(beach("supertubos"), { ...SEA, waveHeight: 0.8, windDirection: 0 }).level,
    ).toBe("Avançado");
    expect(recommend(beach("molhe-leste"), { ...SEA, windDirection: 0 }).level).toBe("Avançado");
  });

  it("rates strong wind from the wrong side as Difícil", () => {
    const r = recommend(beach("lagido"), { ...SEA, windSpeed: 35, windDirection: 0 });
    expect(r.rating).toBe("Difícil");
  });

  it("never invents surf at Porto da Areia Sul from a big offshore sea", () => {
    const sea = {
      waveHeight: 3.1,
      wavePeriod: 11,
      windSpeed: 26,
      windDirection: 0,
      swellDirection: 315,
    };
    for (const level of ["Iniciante", "Intermédio", "Avançado"] as const) {
      const r = recommend(beach("porto-da-areia-sul"), sea, level);
      expect(r.rating, level).toBe("Sem onda");
      expect(r.reason).toBe("noSurfSpot");
      expect(r.localWaveHeight).toBe(0);
    }
    // No surf and sheltered bathing are separate facts: a big NW sea offshore
    // is caution here out of season, not an invented 1.6 m local wave.
    expect(bathAssessment(beach("porto-da-areia-sul"), sea, "outOfSeason")).toMatchObject({
      state: "caution",
      localWaveHeight: 0.4,
    });
  });

  it("caps conditional spots at Médio and explains the uncertainty", () => {
    const sea = {
      waveHeight: 3.1,
      wavePeriod: 11,
      windSpeed: 10,
      windDirection: 180,
      swellDirection: 315,
    };
    for (const id of ["prainha", "gamboa", "molhe-leste", "porto-batel"]) {
      const r = recommend(beach(id), sea, "Avançado");
      expect(r.rating, id).not.toBe("Ideal");
      expect(["Médio", "Difícil", "Evitar", "Fraco"], id).toContain(r.rating);
    }
    expect(recommend(beach("gamboa"), sea, "Intermédio").reason).toBe("conditionalSpot");
  });

  it("discounts swell arriving from outside a beach window", () => {
    const cantinho = beach("cantinho-da-baia");
    expect(swellDirectionFactor(cantinho, 315)).toBe(1);
    expect(swellDirectionFactor(cantinho, 180)).toBe(0.65);
    expect(swellDirectionFactor(cantinho, 90)).toBe(0.35);
    const wrong = recommend(
      cantinho,
      { waveHeight: 1.6, wavePeriod: 10, windSpeed: 10, windDirection: 180, swellDirection: 90 },
      "Iniciante",
    );
    expect(wrong.rating).not.toBe("Ideal");
    expect(wrong.reason).toBe("swellDirection");
  });

  it("keeps established breaks working and respects spot minimums", () => {
    expect(
      recommend(
        beach("supertubos"),
        { waveHeight: 1.6, wavePeriod: 11, windSpeed: 10, windDirection: 0, swellDirection: 270 },
        "Avançado",
      ).rating,
    ).toBe("Ideal");
    expect(
      recommend(
        beach("lagido"),
        { waveHeight: 0.8, wavePeriod: 10, windSpeed: 10, windDirection: 180, swellDirection: 315 },
        "Intermédio",
      ),
    ).toMatchObject({ rating: "Fraco", reason: "belowSpotMinimum" });
  });

  it("classifies every beach and gives non-surf beaches no swell window", () => {
    for (const b of BEACHES) {
      expect(["regular", "conditional", "none"], b.id).toContain(b.surfKind);
      if (b.surfKind === "none") expect(b.swellFrom, b.id).toEqual([]);
      else expect(b.swellFrom.length, b.id).toBeGreaterThan(0);
    }
    expect(BEACHES.filter((b) => b.surfKind === "none").map((b) => b.id)).toEqual([
      "porto-da-areia-norte",
      "porto-da-areia-sul",
    ]);
  });

  it("rates side wind as Médio", () => {
    const r = recommend(beach("supertubos"), { ...SEA, windDirection: 315 });
    expect(r.rating).toBe("Médio");
  });
});

describe("forecast slots", () => {
  it('offers the four day periods after "Agora"', () => {
    expect([...SLOTS]).toEqual([8, 12, 16, 19]);
  });

  it('uses the hourly value closest to the current time for "Agora"', () => {
    expect(nearestHour("09:35")).toBe(10);
    expect(nearestHour("09:20")).toBe(9);
    expect(nearestHour("00:10")).toBe(0);
    expect(nearestHour("23:45")).toBe(23);
  });

  it("reads the clock of Peniche, not the phone's, in winter and summer", () => {
    expect(lisbonClock(new Date("2026-12-23T09:35:00Z"))).toBe("09:35");
    expect(lisbonClock(new Date("2026-07-01T08:35:00Z"))).toBe("09:35");
    expect(lisbonClock(new Date("2026-07-01T23:05:00Z"))).toBe("00:05");
  });
});

describe("days in Peniche", () => {
  it("reads the date of Peniche, not the phone's", () => {
    expect(lisbonDate(new Date("2026-12-23T23:30:00Z"))).toBe("2026-12-23");
    expect(lisbonDate(new Date("2026-07-01T23:30:00Z"))).toBe("2026-07-02");
  });

  it("moves a date across month and year ends", () => {
    expect(addDays("2026-12-23", 1)).toBe("2026-12-24");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
  });
});

describe("APA bathing season and lifeguards", () => {
  it("is outside the season today and tomorrow, so no lifeguard is promised", () => {
    expect(bathingStatus("supertubos", "2026-12-23").kind).toBe("outOfSeason");
    expect(bathingStatus("supertubos", "2026-12-24").kind).toBe("outOfSeason");
  });

  it("covers 1 June to 15 September, both days included", () => {
    expect(bathingStatus("molhe-leste", "2026-05-31").kind).toBe("outOfSeason");
    expect(bathingStatus("molhe-leste", "2026-06-01").kind).toBe("guarded");
    expect(bathingStatus("molhe-leste", "2026-09-15").kind).toBe("guarded");
    expect(bathingStatus("molhe-leste", "2026-09-16").kind).toBe("outOfSeason");
  });

  it("says Porto da Areia Sul is a bathing water without assured lifeguard cover", () => {
    expect(bathingStatus("porto-da-areia-sul", "2026-07-15").kind).toBe("unguarded");
  });

  it("does not claim anything about beaches missing from the official list", () => {
    for (const id of ["belgas", "pico-da-mota", "almagreira", "lagido", "porto-batel"]) {
      expect(bathingStatus(id, "2026-07-15").kind, id).toBe("notListed");
    }
  });

  it("only maps beaches that exist in the app, to distinct official codes", () => {
    const ids = Object.keys(APA_WATERS);
    for (const id of ids) expect(getBeach(id), id).toBeDefined();
    const codes = ids.map((id) => APA_WATERS[id]?.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("writes the season dates in the visitor's language", () => {
    expect(seasonDate("06-01", "pt-PT")).toBe("1 de junho");
    expect(seasonDate("09-15", "en")).toBe("September 15");
  });
});

describe("Banho / Família", () => {
  const sea = { waveHeight: 1.6, wavePeriod: 12, windSpeed: 14, windDirection: 0 };

  it("differentiates sheltered and exposed beaches on the same offshore sea", () => {
    expect(bathAssessment(beach("prainha"), sea, "outOfSeason").state).toBe("avoid");
    expect(bathAssessment(beach("porto-da-areia-sul"), sea, "unguarded").state).toBe("caution");
    expect(bathAssessment(beach("supertubos"), sea, "outOfSeason").state).toBe("danger");
  });

  it("keeps bathing exposure separate from surf exposure on every beach", () => {
    for (const b of BEACHES) {
      expect(b.bathExposure, b.id).toBeGreaterThan(0);
      expect(b.bathExposure, b.id).toBeLessThanOrEqual(1);
      expect(b.bathSwellFrom.length, b.id).toBeGreaterThan(0);
      expect(["verySheltered", "sheltered", "moderate", "exposed", "veryExposed"], b.id).toContain(
        b.bathShelter,
      );
    }
    const sul = beach("porto-da-areia-sul");
    expect(sul.surfExposure).toBe(0);
    expect(sul.bathExposure).toBeLessThan(0.25);
    expect(sul.bathShelter).toBe("verySheltered");
  });

  it("Porto da Areia Sul: good sheltered bathing, prudent winter, danger only in extremes", () => {
    const sul = beach("porto-da-areia-sul");
    const summerModerate = {
      waveHeight: 1.2,
      wavePeriod: 8,
      windSpeed: 12,
      windDirection: 315,
      swellDirection: 315,
    };
    // With assured lifeguard cover it can be Bom; the real APA status is
    // unguarded, so the app must still cap it at Precaução.
    expect(bathAssessment(sul, summerModerate, "guarded").state).toBe("good");
    expect(bathAssessment(sul, summerModerate, "unguarded").state).toBe("caution");

    const winter = {
      waveHeight: 3.1,
      wavePeriod: 11,
      windSpeed: 26,
      windDirection: 0,
      swellDirection: 315,
    };
    expect(bathAssessment(sul, winter, "outOfSeason")).toMatchObject({
      state: "caution",
      localWaveHeight: 0.4,
    });

    const extreme = {
      waveHeight: 5,
      wavePeriod: 14,
      windSpeed: 35,
      windDirection: 270,
      swellDirection: 225,
    };
    expect(bathAssessment(sul, extreme, "outOfSeason").state).toBe("danger");
    // Surf verdict is unchanged in every scenario.
    for (const scenario of [summerModerate, winter, extreme]) {
      expect(recommend(sul, scenario, "Avançado").rating).toBe("Sem onda");
    }
  });

  it("only calls swimming good with confirmed lifeguard cover and calm local conditions", () => {
    const calm = { waveHeight: 0.5, wavePeriod: 8, windSpeed: 10, windDirection: 0 };
    expect(bathAssessment(beach("prainha"), calm, "guarded").state).toBe("good");
    expect(bathAssessment(beach("prainha"), calm, "outOfSeason").state).toBe("caution");
    expect(bathAssessment(beach("belgas"), calm, "notListed").state).toBe("caution");
  });

  it("explains the local estimate and cover in its reasons", () => {
    const result = bathAssessment(beach("porto-da-areia-sul"), sea, "unguarded");
    expect(result.localWaveHeight).toBe(0.3);
    expect(result.reasons).toContain("sheltered");
    expect(result.reasons).toContain("localEstimate");
    expect(result.reasons).toContain("cover");
  });
});

describe("distance", () => {
  it("measures the distance between two beaches in kilometres", () => {
    const km = distanceKm(beach("supertubos"), beach("consolacao"));
    expect(km).toBeGreaterThan(2);
    expect(km).toBeLessThan(2.3);
  });

  it("writes kilometres with the decimal mark of the language", () => {
    expect(formatKm(1.84, ",")).toBe("1,8");
    expect(formatKm(1.84, ".")).toBe("1.8");
    expect(formatKm(312.4, ",")).toBe("312");
    expect(MESSAGES.pt.home.distance(formatKm(1.84, MESSAGES.pt.decimal))).toBe("a 1,8 km de ti");
  });
});

describe("beaches", () => {
  it("keeps the 16 beaches and the exact coastline coordinates", () => {
    expect(BEACHES).toHaveLength(16);
    const at = (id: string) => [beach(id).lat, beach(id).lon];
    expect(at("molhe-leste")).toEqual([39.350077, -9.367004]);
    expect(at("cova-da-alfarroba")).toEqual([39.36048, -9.36404]);
    expect(at("gamboa")).toEqual([39.363803, -9.372691]);
    expect(at("porto-da-areia-norte")).toEqual([39.368796, -9.377972]);
  });

  it("lists Praia da Consolação with its position and favourable winds", () => {
    const c = beach("consolacao");
    expect([c.lat, c.lon]).toEqual([39.3255, -9.3615]);
    expect(c.favourableWinds).toEqual(["N", "NE", "E"]);
  });
});

describe("languages", () => {
  it("opens in the phone's language when it is one of the four, else English", () => {
    expect(detectLang(["fr-CA", "en"])).toBe("fr");
    expect(detectLang(["de-DE", "es-ES"])).toBe("es");
    expect(detectLang(["pt-BR"])).toBe("pt");
    expect(detectLang(["de-DE", "ja"])).toBe("en");
    expect(detectLang([])).toBe("en");
  });

  it("translates every beach warning and every text into all four languages", () => {
    for (const b of BEACHES) {
      for (const lang of ["pt", "en", "fr", "es"] as const) {
        expect(b.warning[lang].trim().length, `${b.id} ${lang}`).toBeGreaterThan(0);
      }
    }
    const shape = (v: unknown): unknown =>
      Array.isArray(v)
        ? v.map(shape)
        : v && typeof v === "object"
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
          : typeof v;
    for (const lang of ["en", "fr", "es"] as const) {
      expect(shape(MESSAGES[lang]), lang).toEqual(shape(MESSAGES.pt));
    }
  });
});

describe("partners", () => {
  it("has the five essential services, with no invented businesses left", () => {
    expect(CATEGORIES).toEqual(["escolas", "alojamento", "restaurantes", "mobilidade", "servicos"]);
    expect(SERVICES).toHaveLength(5);
    expect(SERVICES.every((x) => x.mapsUrl.startsWith("https://maps.app.goo.gl/"))).toBe(true);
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
