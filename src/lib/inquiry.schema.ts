import { z } from "zod";

export const INQUIRY_CATEGORIES = [
  "Escola de Surf",
  "Alojamento",
  "Restaurante/Café",
  "Surf Shop",
  "Outro",
] as const;

export type InquiryCategory = (typeof INQUIRY_CATEGORIES)[number];

export const inquirySchema = z.object({
  name: z.string().trim().min(1, "Indica o teu nome.").max(100),
  businessName: z.string().trim().min(1, "Indica o nome do negócio.").max(120),
  category: z.enum(INQUIRY_CATEGORIES),
  email: z.string().trim().toLowerCase().email("Indica um email válido.").max(255),
  phone: z.string().trim().max(30),
  message: z.string().trim().max(1000),
  /** The person agreed to the privacy policy: nothing is sent without it. */
  consent: z.literal(true),
  /** Hidden field that a person leaves empty. */
  trap: z.string().max(200),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
