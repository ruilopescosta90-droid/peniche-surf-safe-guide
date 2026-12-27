import { render, screen } from "@testing-library/react";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

import { BeachAerialCredit, BeachAerialImage } from "@/components/BeachAerialImage";
import { BeachSheet } from "@/components/BeachSheet";
import { BEACH_AERIAL_IMAGES, beachAerialImage } from "@/lib/beach-images";
import { BEACHES, directionsUrl, getBeach } from "@/lib/beaches";
import { I18nProvider } from "@/lib/i18n";
import { LANGS, MESSAGES } from "@/lib/messages";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...props }: { children: React.ReactNode }) => <a {...props}>{children}</a>,
}));

describe("DGT aerial beach images", () => {
  it("maps every one of the 16 beaches to its own public SVG file", () => {
    expect(Object.keys(BEACH_AERIAL_IMAGES).sort()).toEqual(BEACHES.map((b) => b.id).sort());
    for (const beach of BEACHES) {
      const src = beachAerialImage(beach.id);
      expect(src, beach.id).toBe(`/beaches/${beach.id}.svg`);
      const file = join(process.cwd(), "public", "beaches", `${beach.id}.svg`);
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, file).toBeGreaterThan(50_000);
    }
  });

  it("renders the detail image with translated alt text and DGT/CC BY credit", () => {
    const beach = getBeach("belgas");
    if (!beach) throw new Error("missing beach");
    for (const lang of LANGS) {
      const { unmount } = render(
        <I18nProvider initial={lang}>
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
      const image = screen.getByAltText(MESSAGES[lang].sheet.aerialAlt(beach.name));
      expect(image.getAttribute("src")).toBe("/beaches/belgas.svg");
      expect(image.getAttribute("loading")).toBe("lazy");
      expect(image.getAttribute("width")).toBe("1200");
      expect(image.getAttribute("height")).toBe("800");
      expect(document.body.textContent).toContain("Direção-Geral do Território (DGT)");
      expect(document.body.textContent).toContain("Ortofotos 2025");
      expect(screen.getByRole("link", { name: "CC BY 4.0" }).getAttribute("href")).toBe(
        "https://creativecommons.org/licenses/by/4.0/",
      );
      unmount();
    }
  });

  it("renders a lazy uniform list thumbnail with the shared credit", () => {
    const beach = getBeach("pico-da-mota");
    if (!beach) throw new Error("missing beach");
    const { container } = render(
      <I18nProvider initial="pt">
        <BeachAerialCredit />
        <button type="button">
          <BeachAerialImage beach={beach} variant="list" />
          {beach.name}
        </button>
      </I18nProvider>,
    );
    const image = container.querySelector("img");
    expect(image?.getAttribute("src")).toBe("/beaches/pico-da-mota.svg");
    expect(image?.getAttribute("loading")).toBe("lazy");
    expect(image?.getAttribute("alt")).toBe("");
    expect(container.textContent).toContain("não mostra o mar de hoje");
    expect(container.textContent).toContain("recorte e redimensionamento");
  });
});

describe("corrected beach coordinates", () => {
  it("places Belgas and Pico da Mota at the real beaches used for the DGT crops", () => {
    const belgas = getBeach("belgas");
    const pico = getBeach("pico-da-mota");
    if (!belgas || !pico) throw new Error("missing beach");
    expect(belgas.lat).toBeCloseTo(39.4165, 3);
    expect(belgas.lon).toBeCloseTo(-9.2526, 3);
    expect(pico.lat).toBeCloseTo(39.3873, 3);
    expect(pico.lon).toBeCloseTo(-9.2974, 3);
    expect(directionsUrl(belgas)).toContain("destination=39.4165,-9.252557");
    expect(directionsUrl(pico)).toContain("destination=39.3873,-9.297384");
  });
});
