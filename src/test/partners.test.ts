import { describe, expect, it } from "vitest";

import { SERVICES, serviceMapEmbedUrl } from "@/lib/partners";

describe("essential services map cards", () => {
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

  it("builds an official Google Maps embed from coordinates", () => {
    for (const service of SERVICES) {
      const url = new URL(serviceMapEmbedUrl(service));
      expect(url.hostname).toBe("www.google.com");
      expect(url.pathname).toBe("/maps");
      expect(url.searchParams.get("q")).toBe(`${service.lat},${service.lng}`);
      expect(url.searchParams.get("output")).toBe("embed");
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
