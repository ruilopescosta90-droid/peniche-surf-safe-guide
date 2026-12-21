import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";

import { inquirySchema } from "./inquiry.schema";

export const submitPartnerInquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => inquirySchema.parse(d))
  .handler(async ({ data }) => {
    const { name, businessName, category, email, phone, message, trap } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("partner_inquiries").insert({
      id,
      name,
      business_name: businessName,
      category,
      email,
      phone: phone || null,
      message,
    });
    if (error) {
      console.error("partner inquiry insert failed", error.message);
      return { ok: false as const };
    }
    if (trap) return { ok: true as const }; // a bot: stored, not emailed

    const result = await notifyOwner(
      {
        subject: "Novo pedido de anúncio na Peniche Surf & Mar",
        text: `Nome: ${name}\nNegócio: ${businessName}\nCategoria: ${category}\nEmail: ${email}\nTelefone: ${phone || "-"}\n\n${message}`,
        replyTo: email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `partner-inquiry-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true as const };
  });
