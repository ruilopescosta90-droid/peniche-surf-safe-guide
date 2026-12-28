import { describe, expect, it } from "vitest";

import { inquirySchema } from "@/lib/inquiry.schema";
import { LANGS, MESSAGES } from "@/lib/messages";
import { langOf, pageMeta } from "@/lib/page-meta";
import { SITE } from "@/lib/site";

const valid = {
  name: "Ana",
  businessName: "Surf Camp",
  category: "Escola de Surf",
  email: "  Ana@Example.COM ",
  phone: "",
  message: "",
  consent: true,
  trap: "",
};

describe("partner form consent", () => {
  it("accepts a request only when the privacy policy was accepted", () => {
    expect(inquirySchema.safeParse(valid).success).toBe(true);
    const refused = inquirySchema.safeParse({ ...valid, consent: false });
    expect(refused.success).toBe(false);
    expect(!refused.success && refused.error.issues[0]?.path[0]).toBe("consent");
    expect(inquirySchema.safeParse({ ...valid, consent: undefined }).success).toBe(false);
  });

  it("writes the email in lower case, so the hourly limit cannot be dodged with capitals", () => {
    const parsed = inquirySchema.parse(valid);
    expect(parsed.email).toBe("ana@example.com");
  });
});

describe("page titles and descriptions", () => {
  it("come in the visitor's language, for every page", () => {
    for (const lang of LANGS) {
      for (const page of ["home", "safety", "partners", "privacy"] as const) {
        const meta = pageMeta(page, lang);
        const title = meta.find((m) => "title" in m)?.title as string;
        const description = meta.find((m) => m.name === "description")?.content as string;
        expect(title, `${lang} ${page}`).toContain(MESSAGES[lang].meta[page].title);
        expect(title.endsWith(SITE.name)).toBe(true);
        expect(description.length, `${lang} ${page}`).toBeGreaterThan(40);
      }
    }
    expect(MESSAGES.en.meta.home.title).not.toBe(MESSAGES.pt.meta.home.title);
  });

  it("reads the language the root route found, and falls back to Portuguese", () => {
    expect(langOf([{ routeId: "__root__", loaderData: { lang: "fr" } }])).toBe("fr");
    expect(langOf([{ routeId: "/" }])).toBe("pt");
    expect(langOf([])).toBe("pt");
  });
});

describe("privacy policy", () => {
  it("has the same sections in every language and mentions each service the app uses", () => {
    for (const lang of LANGS) {
      const p = MESSAGES[lang].privacy;
      expect(p.sections, lang).toHaveLength(MESSAGES.pt.privacy.sections.length);
      const all = p.sections.flatMap((s) => s.paragraphs).join(" ");
      for (const service of [
        "Umami",
        "Open-Meteo",
        "OpenStreetMap",
        "Google Fonts",
        "Google Maps",
        "cnpd.pt",
      ]) {
        expect(all, `${lang} ${service}`).toContain(service);
      }
    }
  });

  it("states the 12-month limit for partner requests in every language", () => {
    for (const lang of LANGS) {
      const all = MESSAGES[lang].privacy.sections.flatMap((s) => s.paragraphs).join(" ");
      expect(all, lang).toContain("12");
    }
  });

  it("only promises an email address once the owner has chosen one", () => {
    const p = MESSAGES.pt.privacy;
    expect(p.contactEmail("a@b.pt")).toContain("a@b.pt");
    expect(p.contactForm).toContain("Parceiros");
    expect(typeof SITE.contactEmail).toBe("string");
  });
});
