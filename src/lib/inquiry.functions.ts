import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";

import { inquirySchema } from "./inquiry.schema";

/** Most requests one email may send per hour, and all emails together per ten minutes. */
const PER_EMAIL_PER_HOUR = 3;
const ALL_PER_TEN_MINUTES = 20;

export const submitPartnerInquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => inquirySchema.parse(d))
  .handler(async ({ data }) => {
    const { name, businessName, category, email, phone, message, trap } = data;
    // A bot filled the hidden field: pretend it worked, store and send nothing.
    if (trap) return { ok: true as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Flood guard. If counting fails the visitor is let through: spam is a smaller harm
    // than a real business that cannot reach us.
    const now = Date.now();
    const since = (ms: number) => new Date(now - ms).toISOString();
    const [mine, everyone] = await Promise.all([
      supabaseAdmin
        .from("partner_inquiries")
        .select("id", { count: "exact", head: true })
        .eq("email", email)
        .gte("created_at", since(60 * 60_000)),
      supabaseAdmin
        .from("partner_inquiries")
        .select("id", { count: "exact", head: true })
        .gte("created_at", since(10 * 60_000)),
    ]);
    if ((mine.count ?? 0) >= PER_EMAIL_PER_HOUR || (everyone.count ?? 0) >= ALL_PER_TEN_MINUTES) {
      return { ok: false as const, reason: "tooMany" as const };
    }

    const id = crypto.randomUUID();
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
      return { ok: false as const, reason: "failed" as const };
    }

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
