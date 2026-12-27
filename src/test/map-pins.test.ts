import { describe, expect, it } from "vitest";

import { bathPinGlyph, EXPANDED_PIN_ZOOM, isPinExpanded, surfPinGlyph } from "@/lib/map-pins";
import { MESSAGES } from "@/lib/messages";

describe("compact map pins", () => {
  it("stays compact at the opening zoom and expands when zoomed in or selected", () => {
    expect(isPinExpanded(12, false)).toBe(false);
    expect(isPinExpanded(EXPANDED_PIN_ZOOM - 1, false)).toBe(false);
    expect(isPinExpanded(EXPANDED_PIN_ZOOM, false)).toBe(true);
    expect(isPinExpanded(12, true)).toBe(true);
  });

  it("uses distinct surf glyphs and reserves the check mark for Ideal", () => {
    const glyphs = (["Ideal", "Médio", "Difícil", "Evitar", "Fraco", "Sem onda"] as const).map(
      surfPinGlyph,
    );
    expect(new Set(glyphs.slice(0, 5)).size).toBe(5);
    expect(surfPinGlyph("Ideal")).toBe("✓");
    expect(glyphs.slice(1)).not.toContain("✓");
    expect(surfPinGlyph("Sem onda")).toBe("—");
    expect(surfPinGlyph("Sem onda")).not.toBe("✓");
    expect(surfPinGlyph(null)).toBe("—");
  });

  it("never marks dangerous or avoid swimming with a check mark", () => {
    expect(bathPinGlyph("good")).toBe("✓");
    expect(bathPinGlyph("caution")).toBe("!");
    expect(bathPinGlyph("avoid")).not.toBe("✓");
    expect(bathPinGlyph("danger")).toBe("✕");
    expect(bathPinGlyph(undefined)).toBe("—");
  });

  it("keeps the no-level legend short enough to wrap without ellipsis in every language", () => {
    for (const messages of Object.values(MESSAGES)) {
      const text = `${messages.home.chooseLevel} · ${messages.home.legend}`;
      expect(text).not.toContain("…");
      expect(text.length).toBeLessThanOrEqual(105);
    }
  });
});
