import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { LANGS, MESSAGES } from "@/lib/messages";
import { SERVICES } from "@/lib/partners";

describe("essential services photo cards", () => {
  it("has a verified location and address for every service", () => {
    expect(SERVICES).toHaveLength(5);
    for (const service of SERVICES) {
      expect(service.address.length).toBeGreaterThan(8);
      expect(service.lat).toBeGreaterThan(39.3);
      expect(service.lat).toBeLessThan(39.4);
      expect(service.lng).toBeLessThan(-9.3);
      expect(service.lng).toBeGreaterThan(-9.4);
    }
  });

  it("gives every service its own local photo file, with no Google embed", () => {
    const images = SERVICES.map((s) => s.image);
    expect(new Set(images).size).toBe(5);
    for (const service of SERVICES) {
      expect(service.image, service.name).toMatch(/^\/services\/[a-z-]+\.svg$/);
      const file = join(process.cwd(), "public", service.image);
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, file).toBeGreaterThan(5_000);
      const svg = readFileSync(file, "utf8");
      expect(svg, file).toContain("data:image/webp;base64,");
      expect(svg, file).not.toContain("google");
    }
  });

  it("has translated photo alt text and no map-embed wording left", () => {
    for (const lang of LANGS) {
      expect(MESSAGES[lang].partners.photoOf.length, lang).toBeGreaterThan(3);
      expect("mapOf" in MESSAGES[lang].partners, lang).toBe(false);
      const privacy = MESSAGES[lang].privacy.sections.flatMap((s) => s.paragraphs).join(" ");
      expect(privacy, lang).not.toMatch(
        /embed|incorporam mapas|intègrent Google|incorporan Google/,
      );
      expect(privacy, lang).toContain("Google Maps");
    }
  });

  it("keeps each laundry link on its own business", () => {
    const byName = Object.fromEntries(SERVICES.map((s) => [s.name, s.mapsUrl]));
    expect(byName["Super Clean Lavandaria"]).toContain("7zjML9bmNxvonVLQ7");
    expect(byName["Aqua Blue - Lavandaria Self Service Washstation"]).toContain(
      "eKrzH5f8kzz12TzRA",
    );
    expect(byName["Esfrega Lavandaria Self-Service"]).toContain("YRUwoZiZsBekoV2T6");
  });
});
