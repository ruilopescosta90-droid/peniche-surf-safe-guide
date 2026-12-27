import { describe, expect, it } from "vitest";

import { isAppMode, isLevelSlug, LEVEL_BY_SLUG, SLUG_BY_LEVEL } from "@/lib/preferences";

describe("mode and level preferences", () => {
  it("accepts only known URL values", () => {
    expect(isAppMode("surf")).toBe(true);
    expect(isAppMode("banho")).toBe(true);
    expect(isAppMode("swim")).toBe(false);
    expect(isLevelSlug("iniciante")).toBe(true);
    expect(isLevelSlug("intermedio")).toBe(true);
    expect(isLevelSlug("avancado")).toBe(true);
    expect(isLevelSlug("experiente")).toBe(false);
  });

  it("maps level slugs both ways", () => {
    expect(LEVEL_BY_SLUG.avancado).toBe("Avançado");
    expect(SLUG_BY_LEVEL["Intermédio"]).toBe("intermedio");
  });
});
