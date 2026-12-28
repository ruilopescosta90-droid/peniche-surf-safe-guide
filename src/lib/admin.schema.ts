import { z } from "zod";

import { BEACHES } from "./beaches";

const beachId = z.enum(BEACHES.map((b) => b.id) as [string, ...string[]]);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));
const nullableText = (max: number) =>
  z.union([z.string().trim().max(max), z.null(), z.undefined()]).transform((v) => (v ? v : null));

export const beachContentSchema = z.object({
  beachId,
  name: nullableText(120),
  warning: z.object({
    pt: nullableText(600),
    en: nullableText(600),
    fr: nullableText(600),
    es: nullableText(600),
  }),
  surfKind: z.enum(["regular", "conditional", "none"]),
  minLevel: z.enum(["Iniciante", "Intermédio", "Avançado"]),
  surfExposure: z.number().min(0).max(1),
  bathExposure: z.number().min(0).max(1),
  bathShelter: z.enum(["verySheltered", "sheltered", "moderate", "exposed", "veryExposed"]),
  needsReview: z.boolean(),
});

export const manualAssessmentSchema = z
  .object({
    beachId,
    mode: z.enum(["surf", "banho"]),
    surfRating: z.enum(["Ideal", "Médio", "Difícil", "Evitar", "Fraco", "Sem onda"]).nullable(),
    surfLevel: z.enum(["Iniciante", "Intermédio", "Avançado"]).nullable(),
    bathState: z.enum(["good", "caution", "avoid", "danger"]).nullable(),
    note: z.object({
      pt: z.string().trim().min(3).max(280),
      en: optionalText(280),
      fr: optionalText(280),
      es: optionalText(280),
    }),
    justification: optionalText(500),
    authorLabel: z.string().trim().min(2).max(80),
    startsAt: z.string().datetime(),
    expiresAt: z.string().datetime(),
  })
  .superRefine((value, ctx) => {
    const start = Date.parse(value.startsAt);
    const end = Date.parse(value.expiresAt);
    if (!(end > start)) {
      ctx.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message: "A validade tem de acabar depois de começar.",
      });
    }
    if (end - start > 48 * 60 * 60 * 1000) {
      ctx.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message: "Parecer manual: validade máxima de 48 horas.",
      });
    }
    if (value.mode === "surf" && !value.surfRating) {
      ctx.addIssue({ code: "custom", path: ["surfRating"], message: "Escolhe o estado de surf." });
    }
    if (value.mode === "banho" && !value.bathState) {
      ctx.addIssue({ code: "custom", path: ["bathState"], message: "Escolhe o estado de banho." });
    }
    const note = `${value.note.pt} ${value.note.en ?? ""}`.toLowerCase();
    if (note.includes("seguro para banho") || note.includes("safe to swim")) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Não escrevas que é seguro para banho.",
      });
    }
  });

export const feedbackUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "reviewed", "done"]),
  adminNote: optionalText(500),
});

export const settingsSchema = z.object({
  contactEmail: z
    .union([z.string().trim().email().max(255), z.literal(""), z.null()])
    .transform((v) => (v ? v : null)),
  legalOwner: nullableText(200),
  legalNotePt: nullableText(1000),
  legalNoteEn: nullableText(1000),
});

export const seoSchema = z.object({
  pageKey: z.enum(["home", "safety", "partners", "privacy", "terms", "beach"]),
  lang: z.enum(["pt", "en", "fr", "es"]),
  slug: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug só com letras minúsculas, números e hífens."),
  title: z.string().trim().min(3).max(90),
  description: z.string().trim().min(10).max(220),
});

export const partnerSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  beachId: z.union([beachId, z.null()]),
  descriptionPt: optionalText(400),
  descriptionEn: optionalText(400),
  url: z
    .union([z.string().trim().url().max(500), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v ? v : null)),
  active: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const idSchema = z.object({ id: z.string().uuid() });
