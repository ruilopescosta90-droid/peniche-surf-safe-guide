import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import {
  EMPTY_PUBLIC_CONTENT,
  isManualActive,
  type ManualAssessment,
  type PublicContent,
} from "./admin-logic";
import {
  beachContentSchema,
  feedbackUpdateSchema,
  idSchema,
  manualAssessmentSchema,
  partnerSchema,
  seoSchema,
  settingsSchema,
} from "./admin.schema";
import { BEACHES } from "./beaches";

/* eslint-disable @typescript-eslint/no-explicit-any -- narrow adapter for tables
   that only enter generated Database types after Lovable applies the migration. */
type Row = any;
interface QueryResult {
  data: Row[] | Row | null;
  error: { message: string } | null;
}
interface Table {
  select: (columns?: string) => any;
  insert: (row: Row) => any;
  update: (row: Row) => any;
  upsert: (row: Row, options?: Row) => any;
  delete: () => any;
}
function table(admin: unknown, name: string): Table {
  return (admin as { from: (t: string) => Table }).from(name);
}
async function adminClient() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function assertAdmin(userId: string): Promise<void> {
  const admin = await adminClient();
  const { data, error } = (await table(admin, "user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle()) as QueryResult;
  if (error || !data) throw new Error("Sem permissão de administrador.");
}

async function audit(
  actor: { userId: string; email?: string | null },
  action: string,
  entity: string,
  entityId: string | null,
  details: Row = {},
): Promise<void> {
  const admin = await adminClient();
  const { error } = (await table(admin, "admin_audit_log").insert({
    actor_id: actor.userId,
    actor_email: actor.email ?? null,
    action,
    entity,
    entity_id: entityId,
    details,
  })) as QueryResult;
  if (error) throw new Error(`Alteração feita, mas registo falhou: ${error.message}`);
}

function actorOf(context: { userId: string; claims?: Row }) {
  return { userId: context.userId, email: (context.claims?.["email"] as string) ?? null };
}

function mapManual(row: Row): ManualAssessment {
  return {
    id: row.id,
    beachId: row.beach_id,
    mode: row.mode,
    surfRating: row.surf_rating,
    surfLevel: row.surf_level,
    bathState: row.bath_state,
    note: { pt: row.note_pt, en: row.note_en, fr: row.note_fr, es: row.note_es },
    justification: row.justification,
    authorLabel: row.author_label,
    startsAt: row.starts_at,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    revokedAt: row.revoked_at,
  };
}

function mapBeachContent(row: Row) {
  return {
    beachId: row.beach_id,
    name: row.name,
    warning: { pt: row.warning_pt, en: row.warning_en, fr: row.warning_fr, es: row.warning_es },
    surfKind: row.surf_kind,
    minLevel: row.min_level,
    surfExposure: row.surf_exposure === null ? null : Number(row.surf_exposure),
    bathExposure: row.bath_exposure === null ? null : Number(row.bath_exposure),
    bathShelter: row.bath_shelter,
    needsReview: row.needs_review,
    updatedAt: row.updated_at,
  };
}

/** Public read with safe fallback: missing tables/DB errors return code defaults. */
export const getPublicContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicContent> => {
    try {
      const admin = await adminClient();
      const now = new Date().toISOString();
      const [content, manual, settings] = await Promise.all([
        table(admin, "beach_content").select("*") as Promise<QueryResult>,
        table(admin, "manual_assessments")
          .select("*")
          .is("revoked_at", null)
          .lte("starts_at", now)
          .gt("expires_at", now)
          .order("created_at", { ascending: false }) as Promise<QueryResult>,
        table(admin, "site_settings").select("*").eq("id", 1).maybeSingle() as Promise<QueryResult>,
      ]);
      if (content.error || manual.error) return EMPTY_PUBLIC_CONTENT;
      const manuals = ((manual.data as Row[]) ?? [])
        .map(mapManual)
        .filter((m) => isManualActive(m));
      return {
        beaches: ((content.data as Row[]) ?? []).map(mapBeachContent),
        manual: manuals,
        settings: settings.data
          ? {
              contactEmail: (settings.data as Row).contact_email,
              legalOwner: (settings.data as Row).legal_owner,
            }
          : null,
      };
    } catch {
      return EMPTY_PUBLIC_CONTENT;
    }
  },
);

export const getAdminState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const admin = await adminClient();
    const [content, manual, feedback, settings, seo, partners, auditLog] = await Promise.all([
      table(admin, "beach_content").select("*") as Promise<QueryResult>,
      table(admin, "manual_assessments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100) as Promise<QueryResult>,
      table(admin, "beach_feedback")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200) as Promise<QueryResult>,
      table(admin, "site_settings").select("*").eq("id", 1).maybeSingle() as Promise<QueryResult>,
      table(admin, "seo_pages").select("*").order("page_key").order("lang") as Promise<QueryResult>,
      table(admin, "partners")
        .select("*")
        .order("sort_order")
        .order("name") as Promise<QueryResult>,
      table(admin, "admin_audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100) as Promise<QueryResult>,
    ]);
    const firstError = [content, manual, feedback, settings, seo, partners, auditLog].find(
      (r) => r.error,
    )?.error;
    if (firstError) {
      throw new Error(
        `Backend admin ainda não está criado ou falhou: ${firstError.message}. Aplica primeiro a migração registada (docs/ADMIN.md).`,
      );
    }
    return {
      beaches: BEACHES,
      content: ((content.data as Row[]) ?? []).map(mapBeachContent),
      manual: ((manual.data as Row[]) ?? []).map(mapManual),
      feedback: (feedback.data as Row[]) ?? [],
      settings: (settings.data as Row | null) ?? null,
      seo: (seo.data as Row[]) ?? [],
      partners: (partners.data as Row[]) ?? [],
      audit: (auditLog.data as Row[]) ?? [],
    };
  });

export const saveBeachContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => beachContentSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const admin = await adminClient();
    const { error } = (await table(admin, "beach_content").upsert(
      {
        beach_id: data.beachId,
        name: data.name,
        warning_pt: data.warning.pt,
        warning_en: data.warning.en,
        warning_fr: data.warning.fr,
        warning_es: data.warning.es,
        surf_kind: data.surfKind,
        min_level: data.minLevel,
        surf_exposure: data.surfKind === "none" ? 0 : data.surfExposure,
        bath_exposure: data.bathExposure,
        bath_shelter: data.bathShelter,
        needs_review: data.needsReview,
        updated_by: context.userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "beach_id" },
    )) as QueryResult;
    if (error) throw new Error(error.message);
    await audit(actorOf(context), "update", "beach_content", data.beachId, {
      surfKind: data.surfKind,
      needsReview: data.needsReview,
    });
    return { ok: true as const };
  });

export const createManualAssessment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => manualAssessmentSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const beach = BEACHES.find((b) => b.id === data.beachId);
    if (
      data.mode === "surf" &&
      beach?.surfKind === "none" &&
      data.surfRating !== "Sem onda" &&
      !data.justification
    ) {
      throw new Error("Spot sem onda: parecer diferente exige justificação explícita.");
    }
    const admin = await adminClient();
    const id = crypto.randomUUID();
    const { error } = (await table(admin, "manual_assessments").insert({
      id,
      beach_id: data.beachId,
      mode: data.mode,
      surf_rating: data.mode === "surf" ? data.surfRating : null,
      surf_level: data.mode === "surf" ? data.surfLevel : null,
      bath_state: data.mode === "banho" ? data.bathState : null,
      note_pt: data.note.pt,
      note_en: data.note.en ?? null,
      note_fr: data.note.fr ?? null,
      note_es: data.note.es ?? null,
      justification: data.justification ?? null,
      author_label: data.authorLabel,
      created_by: context.userId,
      starts_at: data.startsAt,
      expires_at: data.expiresAt,
    })) as QueryResult;
    if (error) throw new Error(error.message);
    await audit(actorOf(context), "create", "manual_assessment", id, {
      beachId: data.beachId,
      mode: data.mode,
      expiresAt: data.expiresAt,
    });
    return { ok: true as const, id };
  });

export const revokeManualAssessment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => idSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const admin = await adminClient();
    const { error } = (await table(admin, "manual_assessments")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", data.id)) as QueryResult;
    if (error) throw new Error(error.message);
    await audit(actorOf(context), "revoke", "manual_assessment", data.id);
    return { ok: true as const };
  });

export const updateFeedback = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => feedbackUpdateSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const admin = await adminClient();
    const { error } = (await table(admin, "beach_feedback")
      .update({
        status: data.status,
        admin_note: data.adminNote ?? null,
        reviewed_at: data.status === "new" ? null : new Date().toISOString(),
        reviewed_by: data.status === "new" ? null : context.userId,
      })
      .eq("id", data.id)) as QueryResult;
    if (error) throw new Error(error.message);
    await audit(actorOf(context), "update", "beach_feedback", data.id, { status: data.status });
    return { ok: true as const };
  });

export const saveSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => settingsSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const admin = await adminClient();
    const { error } = (await table(admin, "site_settings").upsert(
      {
        id: 1,
        contact_email: data.contactEmail,
        legal_owner: data.legalOwner,
        legal_note_pt: data.legalNotePt,
        legal_note_en: data.legalNoteEn,
        updated_by: context.userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    )) as QueryResult;
    if (error) throw new Error(error.message);
    await audit(actorOf(context), "update", "site_settings", "1", {
      contactEmailSet: Boolean(data.contactEmail),
      legalOwnerSet: Boolean(data.legalOwner),
    });
    return { ok: true as const };
  });

export const saveSeo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => seoSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const admin = await adminClient();
    const { error } = (await table(admin, "seo_pages").upsert(
      {
        page_key: data.pageKey,
        lang: data.lang,
        slug: data.slug,
        title: data.title,
        description: data.description,
        updated_by: context.userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "page_key,lang" },
    )) as QueryResult;
    if (error) throw new Error(error.message);
    await audit(actorOf(context), "update", "seo_page", `${data.pageKey}:${data.lang}`, {
      slug: data.slug,
    });
    return { ok: true as const };
  });

export const savePartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => partnerSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const admin = await adminClient();
    const id = data.id ?? crypto.randomUUID();
    const { error } = (await table(admin, "partners").upsert(
      {
        id,
        name: data.name,
        category: data.category,
        beach_id: data.beachId,
        description_pt: data.descriptionPt ?? null,
        description_en: data.descriptionEn ?? null,
        url: data.url,
        active: data.active,
        sort_order: data.sortOrder,
        updated_by: context.userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    )) as QueryResult;
    if (error) throw new Error(error.message);
    await audit(actorOf(context), "upsert", "partner", id, { active: data.active });
    return { ok: true as const, id };
  });
