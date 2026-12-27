import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BeachFeedback } from "@/components/BeachFeedback";
import { buildBeachFeedbackPayload } from "@/lib/beach-feedback.payload";
import { beachFeedbackSchema } from "@/lib/beach-feedback.schema";
import { getBeach } from "@/lib/beaches";
import { I18nProvider } from "@/lib/i18n";
import { LANGS, MESSAGES } from "@/lib/messages";

const submitMock = vi.fn();

vi.mock("@tanstack/react-start", () => ({
  useServerFn: () => submitMock,
}));

vi.mock("@/lib/beach-feedback.functions", () => ({
  submitBeachFeedback: vi.fn(),
}));

vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

const beach = getBeach("porto-da-areia-sul");
if (!beach) throw new Error("missing beach");

const props = {
  beach,
  date: "2026-12-27",
  whenLabel: "Condições atuais • 22:12",
  sea: {
    waveHeight: 3.1,
    wavePeriod: 11,
    swellDirection: 300,
    windSpeed: 26,
    windDirection: 0,
  },
  rec: {
    rating: "Sem onda" as const,
    level: "Intermédio" as const,
    windFit: "favorável" as const,
    localWaveHeight: 0,
    reason: "noSurfSpot" as const,
  },
  bath: { state: "caution" as const, localWaveHeight: 0.4, reasons: [] },
  mode: "banho" as const,
  userLevel: "Avançado" as const,
};

function renderFeedback(lang: (typeof LANGS)[number] = "pt") {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <I18nProvider initial={lang}>
        <BeachFeedback {...props} />
      </I18nProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  submitMock.mockReset();
});

describe("beach feedback form", () => {
  it("starts closed, expands, validates and sends the shown verdicts without location", async () => {
    submitMock.mockResolvedValue({ ok: true });
    renderFeedback();

    const toggle = screen.getByRole("button", {
      name: "Conheces esta praia? Ajuda a corrigir.",
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("O veredito de surf está certo?")).toBeNull();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "Enviar feedback" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Responde a pelo menos uma pergunta",
    );
    expect(submitMock).not.toHaveBeenCalled();

    const noButtons = screen.getAllByLabelText("Não");
    fireEvent.click(noButtons[0] as HTMLElement);
    fireEvent.change(screen.getByLabelText("O que está errado? (opcional)"), {
      target: { value: "Quase não há ondas; é boa para banho." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Enviar feedback" }));

    await waitFor(() => expect(submitMock).toHaveBeenCalledTimes(1));
    const payload = submitMock.mock.calls[0]?.[0]?.data;
    expect(payload).toMatchObject({
      beachId: "porto-da-areia-sul",
      lang: "pt",
      mode: "banho",
      userLevel: "Avançado",
      surfVerdict: "Sem onda",
      bathVerdict: "caution",
      surfCorrect: false,
      bathCorrect: null,
      message: "Quase não há ondas; é boa para banho.",
      contactEmail: "",
      forecastDate: "2026-12-27",
    });
    expect(payload.conditions).toMatchObject({ waveHeight: 3.1, wavePeriod: 11 });
    expect(Object.keys(payload)).not.toContain("location");
    expect(Object.keys(payload)).not.toContain("distance");
    expect(Object.keys(payload)).not.toContain("lat");
    expect(Object.keys(payload)).not.toContain("lon");
    expect(await screen.findByText("Obrigado. Feedback recebido.")).toBeTruthy();
  });

  it("shows an error and lets the person retry", async () => {
    submitMock
      .mockResolvedValueOnce({ ok: false, reason: "failed" })
      .mockResolvedValueOnce({ ok: true });
    renderFeedback();
    fireEvent.click(screen.getByRole("button", { name: "Conheces esta praia? Ajuda a corrigir." }));
    fireEvent.click(screen.getAllByLabelText("Sim")[1] as HTMLElement);
    fireEvent.click(screen.getByRole("button", { name: "Enviar feedback" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível enviar");
    fireEvent.click(screen.getByRole("button", { name: "Enviar feedback" }));
    expect(await screen.findByText("Obrigado. Feedback recebido.")).toBeTruthy();
    expect(submitMock).toHaveBeenCalledTimes(2);
  });

  it("has complete feedback text in PT, EN, FR and ES", () => {
    for (const lang of LANGS) {
      const { unmount } = renderFeedback(lang);
      expect(screen.getByRole("button", { name: MESSAGES[lang].feedback.title })).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: MESSAGES[lang].feedback.title }));
      expect(screen.getByText(MESSAGES[lang].feedback.surfQuestion)).toBeTruthy();
      expect(screen.getByText(MESSAGES[lang].feedback.bathQuestion)).toBeTruthy();
      expect(document.body.textContent).not.toContain("undefined");
      unmount();
    }
  });
});

describe("beach feedback schema", () => {
  const valid = buildBeachFeedbackPayload(props, "pt", {
    surfCorrect: false,
    bathCorrect: true,
    message: "",
    contactEmail: "",
    trap: "",
  });

  it("accepts a minimal private correction", () => {
    expect(beachFeedbackSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects empty feedback, bad contact, unknown beach and location fields", () => {
    expect(
      beachFeedbackSchema.safeParse({ ...valid, surfCorrect: null, bathCorrect: null }).success,
    ).toBe(false);
    expect(beachFeedbackSchema.safeParse({ ...valid, contactEmail: "não-email" }).success).toBe(
      false,
    );
    expect(beachFeedbackSchema.safeParse({ ...valid, beachId: "praia-inventada" }).success).toBe(
      false,
    );
    expect(
      beachFeedbackSchema.safeParse({ ...valid, location: { lat: 39.35, lon: -9.38 } }).success,
    ).toBe(false);
    expect(beachFeedbackSchema.safeParse({ ...valid, message: "x".repeat(501) }).success).toBe(
      false,
    );
  });
});
