import { z } from "zod";

import { BEACHES } from "./beaches";
import { LANGS } from "./messages";

export const BEACH_FEEDBACK_SURF_VERDICTS = [
  "Ideal",
  "Médio",
  "Difícil",
  "Evitar",
  "Fraco",
  "Sem onda",
] as const;

export const BEACH_FEEDBACK_BATH_VERDICTS = ["good", "caution", "avoid", "danger"] as const;

const beachIds = BEACHES.map((beach) => beach.id) as [string, ...string[]];

const conditionsSchema = z
  .object({
    waveHeight: z.number().finite().min(0).max(30),
    wavePeriod: z.number().finite().min(0).max(40),
    swellDirection: z.number().finite().min(0).max(360),
    windSpeed: z.number().finite().min(0).max(250),
    windDirection: z.number().finite().min(0).max(360),
    surfLocalWaveHeight: z.number().finite().min(0).max(30).nullable(),
    bathLocalWaveHeight: z.number().finite().min(0).max(30).nullable(),
  })
  .strict();

export const beachFeedbackSchema = z
  .object({
    beachId: z.enum(beachIds),
    lang: z.enum(LANGS),
    mode: z.enum(["surf", "banho"]),
    userLevel: z.enum(["Iniciante", "Intermédio", "Avançado"]).nullable(),
    surfVerdict: z.enum(BEACH_FEEDBACK_SURF_VERDICTS).nullable(),
    bathVerdict: z.enum(BEACH_FEEDBACK_BATH_VERDICTS).nullable(),
    surfCorrect: z.boolean().nullable(),
    bathCorrect: z.boolean().nullable(),
    message: z.string().trim().max(500),
    contactEmail: z
      .string()
      .trim()
      .toLowerCase()
      .max(255)
      .refine((value) => value === "" || z.string().email().safeParse(value).success),
    forecastDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    whenLabel: z.string().trim().min(1).max(80),
    conditions: conditionsSchema.nullable(),
    /** Hidden field that a person leaves empty. */
    trap: z.string().max(200),
  })
  .strict()
  .refine(
    (data) => data.surfCorrect !== null || data.bathCorrect !== null || data.message.length > 0,
    { message: "Answer at least one question or write what is wrong." },
  );

export type BeachFeedbackInput = z.infer<typeof beachFeedbackSchema>;
