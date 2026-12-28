import { describe, expect, it } from "vitest";

import {
  activeManualFor,
  applyManualBath,
  applyManualSurf,
  isManualActive,
  mergeBeachContent,
  type ManualAssessment,
} from "@/lib/admin-logic";
import { manualAssessmentSchema } from "@/lib/admin.schema";
import { getBeach } from "@/lib/beaches";
import type { BathAssessment, Recommendation } from "@/lib/surf";

const now = new Date("2026-12-28T10:00:00.000Z");

function manual(patch: Partial<ManualAssessment> = {}): ManualAssessment {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    beachId: "consolacao",
    mode: "surf",
    surfRating: "Ideal",
    surfLevel: "Intermédio",
    bathState: null,
    note: { pt: "Parecer de teste" },
    authorLabel: "Rui",
    startsAt: "2026-12-28T09:00:00.000Z",
    expiresAt: "2026-12-28T21:00:00.000Z",
    createdAt: "2026-12-28T09:00:00.000Z",
    ...patch,
  };
}

const rec: Recommendation = {
  rating: "Médio",
  level: "Intermédio",
  windFit: "neutro",
  localWaveHeight: 1,
  reason: "poorSea",
};
const bath = (state: BathAssessment["state"]): BathAssessment => ({
  state,
  localWaveHeight: 0.5,
  reasons: ["localEstimate"],
});

describe("admin beach content fallback", () => {
  it("keeps code defaults when override is empty", () => {
    const beach = getBeach("consolacao")!;
    expect(mergeBeachContent(beach, null)).toBe(beach);
    expect(
      mergeBeachContent(beach, {
        beachId: beach.id,
        name: "  ",
        warning: { pt: "" },
        surfExposure: Number.NaN,
      }).warning.pt,
    ).toBe(beach.warning.pt);
  });

  it("applies valid overrides and clamps exposure", () => {
    const beach = getBeach("consolacao")!;
    const merged = mergeBeachContent(beach, {
      beachId: beach.id,
      warning: { pt: "Texto novo" },
      surfExposure: 2,
      bathExposure: -1,
    });
    expect(merged.warning.pt).toBe("Texto novo");
    expect(merged.warning.en).toBe(beach.warning.en);
    expect(merged.surfExposure).toBe(1);
    expect(merged.bathExposure).toBe(0);
  });
});

describe("manual assessment expiry and safe overlap", () => {
  it("expired or revoked manual is never active", () => {
    expect(isManualActive(manual(), now)).toBe(true);
    expect(isManualActive(manual({ expiresAt: "2026-12-28T10:00:00.000Z" }), now)).toBe(false);
    expect(isManualActive(manual({ revokedAt: now.toISOString() }), now)).toBe(false);
    expect(
      activeManualFor(
        [manual({ expiresAt: "2026-12-28T09:30:00.000Z" })],
        "consolacao",
        "surf",
        now,
      ),
    ).toBeNull();
  });

  it("surf manual respects user level and conditional/no-wave caps", () => {
    const regular = getBeach("consolacao")!;
    expect(applyManualSurf(regular, rec, manual(), "Iniciante").rating).toBe("Evitar");
    expect(applyManualSurf(regular, rec, manual(), "Avançado").rating).toBe("Ideal");

    const conditional = getBeach("gamboa")!;
    expect(
      applyManualSurf(conditional, rec, manual({ beachId: "gamboa" }), "Avançado").rating,
    ).toBe("Médio");

    const noWave = getBeach("porto-da-areia-sul")!;
    expect(
      applyManualSurf(
        noWave,
        { ...rec, rating: "Sem onda" },
        manual({ beachId: noWave.id }),
        "Avançado",
      ).rating,
    ).toBe("Sem onda");
    expect(
      applyManualSurf(
        noWave,
        { ...rec, rating: "Sem onda" },
        manual({ beachId: noWave.id, justification: "Onda rara observada no local" }),
        "Avançado",
      ).rating,
    ).toBe("Médio");
  });

  it("bath manual improves at most one step and never good without lifeguard", () => {
    const goodManual = manual({ mode: "banho", surfRating: null, bathState: "good" });
    expect(applyManualBath(bath("danger"), goodManual, "guarded").state).toBe("avoid");
    expect(applyManualBath(bath("avoid"), goodManual, "guarded").state).toBe("caution");
    expect(applyManualBath(bath("caution"), goodManual, "unguarded").state).toBe("caution");
    expect(applyManualBath(bath("caution"), goodManual, "guarded").state).toBe("good");
    expect(
      applyManualBath(bath("good"), manual({ mode: "banho", bathState: "danger" }), "guarded")
        .state,
    ).toBe("danger");
  });

  it("schema rejects long validity and safe-swimming wording", () => {
    const base = {
      beachId: "consolacao",
      mode: "banho" as const,
      surfRating: null,
      surfLevel: null,
      bathState: "caution" as const,
      note: { pt: "Confirmar no local" },
      authorLabel: "Rui",
      startsAt: "2026-12-28T10:00:00.000Z",
      expiresAt: "2026-12-30T10:00:01.000Z",
    };
    expect(manualAssessmentSchema.safeParse(base).success).toBe(false);
    expect(
      manualAssessmentSchema.safeParse({
        ...base,
        expiresAt: "2026-12-28T22:00:00.000Z",
        note: { pt: "Está seguro para banho" },
      }).success,
    ).toBe(false);
  });
});
