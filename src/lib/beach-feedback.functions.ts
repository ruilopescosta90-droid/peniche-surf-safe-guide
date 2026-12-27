import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";

import { getBeach } from "./beaches";
import { beachFeedbackSchema } from "./beach-feedback.schema";

/** Flood guards: all feedback together, and one optional contact email. */
const ALL_PER_TEN_MINUTES = 20;
const PER_EMAIL_PER_HOUR = 3;

interface CountResult {
  count: number | null;
  error: { message: string } | null;
}

interface InsertResult {
  error: { message: string } | null;
}

interface BeachFeedbackTable {
  select: (
    columns: string,
    options: { count: "exact"; head: true },
  ) => {
    gte: (
      column: string,
      value: string,
    ) => Promise<CountResult> & {
      eq: (column: string, value: string) => Promise<CountResult>;
    };
    eq: (
      column: string,
      value: string,
    ) => { gte: (column: string, value: string) => Promise<CountResult> };
  };
  insert: (row: Record<string, unknown>) => Promise<InsertResult>;
}

/**
 * The beach_feedback table is created in Lovable/Supabase outside this repo, so the
 * generated Database types do not know it yet. This narrow adapter keeps the server
 * function typed without editing generated files or exposing the service role.
 */
function beachFeedbackTable(supabaseAdmin: unknown): BeachFeedbackTable {
  const client = supabaseAdmin as { from: (table: string) => BeachFeedbackTable };
  return client.from("beach_feedback");
}

const yesNo = (value: boolean | null) => (value === null ? "sem resposta" : value ? "sim" : "não");

export const submitBeachFeedback = createServerFn({ method: "POST" })
  .inputValidator((d) => beachFeedbackSchema.parse(d))
  .handler(async ({ data }) => {
    // A bot filled the hidden field: pretend it worked, store and send nothing.
    if (data.trap) return { ok: true as const };

    const beach = getBeach(data.beachId);
    if (!beach) return { ok: false as const, reason: "failed" as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const table = beachFeedbackTable(supabaseAdmin);

    const now = Date.now();
    const since = (ms: number) => new Date(now - ms).toISOString();
    const [everyone, mine] = await Promise.all([
      table.select("id", { count: "exact", head: true }).gte("created_at", since(10 * 60_000)),
      data.contactEmail
        ? table
            .select("id", { count: "exact", head: true })
            .eq("contact_email", data.contactEmail)
            .gte("created_at", since(60 * 60_000))
        : Promise.resolve<CountResult>({ count: 0, error: null }),
    ]);
    if ((everyone.count ?? 0) >= ALL_PER_TEN_MINUTES || (mine.count ?? 0) >= PER_EMAIL_PER_HOUR) {
      return { ok: false as const, reason: "tooMany" as const };
    }

    const id = crypto.randomUUID();
    const { error } = await table.insert({
      id,
      beach_id: data.beachId,
      beach_name: beach.name,
      lang: data.lang,
      mode: data.mode,
      user_level: data.userLevel,
      surf_verdict: data.surfVerdict,
      bath_verdict: data.bathVerdict,
      surf_correct: data.surfCorrect,
      bath_correct: data.bathCorrect,
      message: data.message,
      contact_email: data.contactEmail || null,
      forecast_date: data.forecastDate,
      when_label: data.whenLabel,
      conditions: data.conditions,
    });
    if (error) {
      console.error("beach feedback insert failed", error.message);
      return { ok: false as const, reason: "failed" as const };
    }

    const conditions = data.conditions
      ? `Ondas ao largo: ${data.conditions.waveHeight} m · ${data.conditions.wavePeriod} s · ondulação ${data.conditions.swellDirection}° · vento ${data.conditions.windDirection}° ${data.conditions.windSpeed} km/h`
      : "Condições: indisponíveis no momento do feedback";
    const result = await notifyOwner(
      {
        subject: `Feedback de praia: ${beach.name}`,
        text: [
          `Praia: ${beach.name} (${data.beachId})`,
          `Idioma/modo/nível: ${data.lang} · ${data.mode} · ${data.userLevel ?? "sem nível"}`,
          `Veredito surf mostrado: ${data.surfVerdict ?? "indisponível"} · está certo? ${yesNo(data.surfCorrect)}`,
          `Veredito banho mostrado: ${data.bathVerdict ?? "indisponível"} · está certo? ${yesNo(data.bathCorrect)}`,
          `Previsão: ${data.forecastDate} · ${data.whenLabel}`,
          conditions,
          `Contacto opcional: ${data.contactEmail || "-"}`,
          "",
          data.message || "(sem mensagem)",
        ].join("\n"),
        ...(data.contactEmail ? { replyTo: data.contactEmail } : {}),
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `beach-feedback-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true as const };
  });
