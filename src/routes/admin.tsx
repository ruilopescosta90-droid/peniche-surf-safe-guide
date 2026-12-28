import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";
import { isExpiringSoon, isManualActive, type ManualAssessment } from "@/lib/admin-logic";
import {
  createManualAssessment,
  getAdminState,
  revokeManualAssessment,
  saveBeachContent,
  savePartner,
  saveSeo,
  saveSettings,
  updateFeedback,
} from "@/lib/admin.functions";
import { BEACHES, type Beach } from "@/lib/beaches";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin | Peniche Surf & Mar" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

/* eslint-disable @typescript-eslint/no-explicit-any */
type AdminState = Awaited<ReturnType<typeof getAdminState>>;
type Tab = "painel" | "praias" | "pareceres" | "feedback" | "seo" | "parceiros" | "registo";

const input =
  "mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-base text-foreground";
const label = "block text-sm font-semibold";
const button =
  "min-h-11 rounded-full bg-primary px-4 py-2 font-bold text-primary-foreground disabled:opacity-50";
const ghost = "min-h-11 rounded-full border border-border bg-card px-4 py-2 font-semibold";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-card p-4 shadow-card">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function localInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [state, setState] = useState<AdminState | null>(null);
  const [tab, setTab] = useState<Tab>("painel");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      setState(await getAdminState());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível carregar o admin.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setSignedIn(Boolean(data.session));
      if (data.session) void load();
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
      if (session) void load();
      else setState(null);
    });
    return () => data.subscription.unsubscribe();
  }, [load]);

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(success);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Algo correu mal.");
    } finally {
      setBusy(false);
    }
  }

  async function login(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setPassword("");
    if (authError) setError("Email ou password incorretos, ou conta ainda não ativada.");
    setBusy(false);
  }

  if (signedIn === null) return <main className="p-4">A verificar sessão…</main>;

  if (!signedIn) {
    return (
      <main className="space-y-4 p-4 pb-24">
        <h1 className="font-display text-3xl font-extrabold">Admin</h1>
        <p className="text-muted-foreground">
          Acesso privado. Não há registo público: a conta é criada pelo dono no Lovable
          Cloud/Supabase e depois recebe a role <strong>admin</strong>.
        </p>
        <form onSubmit={login} className="space-y-3 rounded-3xl border border-border bg-card p-4">
          <label className={label}>
            Email
            <input
              className={input}
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className={label}>
            Password
            <input
              className={input}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && (
            <p role="alert" className="font-semibold text-destructive">
              {error}
            </p>
          )}
          <button className={`${button} w-full`} disabled={busy}>
            Entrar
          </button>
        </form>
      </main>
    );
  }

  const tabs: [Tab, string][] = [
    ["painel", "Painel"],
    ["praias", "Praias"],
    ["pareceres", "Pareceres"],
    ["feedback", "Feedback"],
    ["seo", "SEO e definições"],
    ["parceiros", "Parceiros"],
    ["registo", "Registo"],
  ];

  return (
    <main className="space-y-4 p-4 pb-24">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Admin</h1>
          <p className="text-sm text-muted-foreground">Peniche Surf &amp; Mar · gestão privada</p>
        </div>
        <button className={ghost} onClick={() => void supabase.auth.signOut()}>
          Sair
        </button>
      </div>

      <nav aria-label="Secções do admin" className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map(([key, text]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className={`min-h-11 shrink-0 rounded-full px-4 font-bold ${tab === key ? "bg-primary text-primary-foreground" : "border border-border bg-card"}`}
          >
            {text}
          </button>
        ))}
      </nav>

      {busy && <p>A trabalhar…</p>}
      {notice && (
        <p role="status" className="rounded-2xl bg-accent p-3 font-semibold">
          {notice}
        </p>
      )}
      {error && (
        <div role="alert" className="rounded-2xl border-2 border-destructive bg-card p-3">
          <p className="font-semibold">{error}</p>
          <button className={`${ghost} mt-2`} onClick={() => void load()}>
            Tentar outra vez
          </button>
        </div>
      )}

      {state && tab === "painel" && <Dashboard state={state} go={setTab} />}
      {state && tab === "praias" && <Beaches state={state} run={run} busy={busy} />}
      {state && tab === "pareceres" && <Manual state={state} run={run} busy={busy} />}
      {state && tab === "feedback" && <Feedback state={state} run={run} busy={busy} />}
      {state && tab === "seo" && <SeoSettings state={state} run={run} busy={busy} />}
      {state && tab === "parceiros" && <Partners state={state} run={run} busy={busy} />}
      {state && tab === "registo" && (
        <Card title="Registo de alterações">
          {state.audit.length === 0 && (
            <p className="text-muted-foreground">Ainda sem alterações registadas.</p>
          )}
          {state.audit.map((row: any) => (
            <article key={row.id} className="rounded-2xl bg-muted p-3">
              <p className="font-bold">
                {row.action} · {row.entity} {row.entity_id ?? ""}
              </p>
              <p className="text-sm text-muted-foreground">
                {new Date(row.created_at).toLocaleString("pt-PT", { timeZone: "Europe/Lisbon" })}
                {row.actor_email ? ` · ${row.actor_email}` : ""}
              </p>
            </article>
          ))}
        </Card>
      )}
    </main>
  );
}

function Dashboard({ state, go }: { state: AdminState; go: (tab: Tab) => void }) {
  const active = state.manual.filter((m) => isManualActive(m));
  const expiring = active.filter((m) => isExpiringSoon(m));
  const pendingFeedback = state.feedback.filter((f: any) => (f.status ?? "new") === "new");
  const review = BEACHES.filter((beach) => {
    const override = state.content.find((c) => c.beachId === beach.id);
    return !override || override.needsReview;
  });
  const items: [string, number, Tab][] = [
    ["Pareceres ativos", active.length, "pareceres"],
    ["A expirar em 6 h", expiring.length, "pareceres"],
    ["Feedback por tratar", pendingFeedback.length, "feedback"],
    ["Praias por rever", review.length, "praias"],
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map(([text, count, target]) => (
        <button
          key={text}
          onClick={() => go(target)}
          className="rounded-3xl border border-border bg-card p-4 text-left shadow-card"
        >
          <span className="block font-display text-4xl font-extrabold">{count}</span>
          <span className="font-semibold">{text}</span>
        </button>
      ))}
      <p className="col-span-2 rounded-2xl bg-muted p-3 text-sm">
        Regra de ouro: parecer manual expira sempre (máx. 48 h) e nunca diz que é seguro para banho.
        Sem dados na base, a app pública usa os valores do código.
      </p>
    </div>
  );
}

function Beaches({
  state,
  run,
  busy,
}: {
  state: AdminState;
  run: (a: () => Promise<unknown>, s: string) => Promise<void>;
  busy: boolean;
}) {
  const [beachId, setBeachId] = useState(BEACHES[0]?.id ?? "");
  const beach = BEACHES.find((b) => b.id === beachId) as Beach;
  const override = state.content.find((c) => c.beachId === beachId);
  const [form, setForm] = useState<any>(null);

  useEffect(() => {
    setForm({
      name: override?.name ?? beach.name,
      warning: {
        pt: override?.warning?.pt ?? beach.warning.pt,
        en: override?.warning?.en ?? beach.warning.en,
        fr: override?.warning?.fr ?? beach.warning.fr,
        es: override?.warning?.es ?? beach.warning.es,
      },
      surfKind: override?.surfKind ?? beach.surfKind,
      minLevel: override?.minLevel ?? beach.minLevel,
      surfExposure: override?.surfExposure ?? beach.surfExposure,
      bathExposure: override?.bathExposure ?? beach.bathExposure,
      bathShelter: override?.bathShelter ?? beach.bathShelter,
      needsReview: override?.needsReview ?? true,
    });
  }, [beachId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!form) return null;
  return (
    <Card title="Praias">
      <label className={label}>
        Praia
        <select className={input} value={beachId} onChange={(e) => setBeachId(e.target.value)}>
          {BEACHES.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
              {state.content.find((c) => c.beachId === b.id)?.needsReview === false
                ? ""
                : " · por rever"}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Nome
        <input
          className={input}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </label>
      {(["pt", "en", "fr", "es"] as const).map((lang) => (
        <label key={lang} className={label}>
          Aviso ({lang.toUpperCase()})
          <textarea
            className={input}
            rows={3}
            maxLength={600}
            value={form.warning[lang]}
            onChange={(e) =>
              setForm({ ...form, warning: { ...form.warning, [lang]: e.target.value } })
            }
          />
        </label>
      ))}
      <div className="grid grid-cols-2 gap-3">
        <label className={label}>
          Tipo de surf
          <select
            className={input}
            value={form.surfKind}
            onChange={(e) => setForm({ ...form, surfKind: e.target.value })}
          >
            <option value="regular">Regular</option>
            <option value="conditional">Condicional</option>
            <option value="none">Sem onda</option>
          </select>
        </label>
        <label className={label}>
          Nível mínimo
          <select
            className={input}
            value={form.minLevel}
            onChange={(e) => setForm({ ...form, minLevel: e.target.value })}
          >
            <option>Iniciante</option>
            <option>Intermédio</option>
            <option>Avançado</option>
          </select>
        </label>
        <label className={label}>
          Exposição surf (0–1)
          <input
            className={input}
            type="number"
            min="0"
            max="1"
            step="0.05"
            value={form.surfExposure}
            onChange={(e) => setForm({ ...form, surfExposure: Number(e.target.value) })}
          />
        </label>
        <label className={label}>
          Exposição banho (0–1)
          <input
            className={input}
            type="number"
            min="0"
            max="1"
            step="0.05"
            value={form.bathExposure}
            onChange={(e) => setForm({ ...form, bathExposure: Number(e.target.value) })}
          />
        </label>
      </div>
      <label className={label}>
        Abrigo de banho
        <select
          className={input}
          value={form.bathShelter}
          onChange={(e) => setForm({ ...form, bathShelter: e.target.value })}
        >
          <option value="verySheltered">Muito abrigada</option>
          <option value="sheltered">Abrigada</option>
          <option value="moderate">Moderada</option>
          <option value="exposed">Exposta</option>
          <option value="veryExposed">Muito exposta</option>
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          className="size-5"
          checked={form.needsReview}
          onChange={(e) => setForm({ ...form, needsReview: e.target.checked })}
        />
        Ainda por rever com quem está na água
      </label>
      <button
        className={`${button} w-full`}
        disabled={busy}
        onClick={() =>
          void run(() => saveBeachContent({ data: { beachId, ...form } }), "Praia guardada.")
        }
      >
        Guardar praia
      </button>
    </Card>
  );
}

function Manual({
  state,
  run,
  busy,
}: {
  state: AdminState;
  run: (a: () => Promise<unknown>, s: string) => Promise<void>;
  busy: boolean;
}) {
  const now = useMemo(() => new Date(), []);
  const [form, setForm] = useState<any>({
    beachId: BEACHES[0]?.id,
    mode: "surf",
    surfRating: "Médio",
    surfLevel: "Intermédio",
    bathState: "caution",
    note: { pt: "", en: "", fr: "", es: "" },
    justification: "",
    authorLabel: "Rui",
    startsAt: localInputValue(now),
    expiresAt: localInputValue(new Date(now.getTime() + 12 * 60 * 60 * 1000)),
  });
  return (
    <div className="space-y-4">
      <Card title="Novo parecer manual">
        <p className="text-sm text-muted-foreground">
          Sobrepõe o automático só dentro da validade. Banho só melhora um nível, nunca fica “Bom”
          sem nadador-salvador assegurado e nunca é apresentado como seguro.
        </p>
        <label className={label}>
          Praia
          <select
            className={input}
            value={form.beachId}
            onChange={(e) => setForm({ ...form, beachId: e.target.value })}
          >
            {BEACHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>
            Modo
            <select
              className={input}
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
            >
              <option value="surf">Surf</option>
              <option value="banho">Banho</option>
            </select>
          </label>
          {form.mode === "surf" ? (
            <label className={label}>
              Estado surf
              <select
                className={input}
                value={form.surfRating}
                onChange={(e) => setForm({ ...form, surfRating: e.target.value })}
              >
                {["Ideal", "Médio", "Difícil", "Evitar", "Fraco", "Sem onda"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ) : (
            <label className={label}>
              Estado banho
              <select
                className={input}
                value={form.bathState}
                onChange={(e) => setForm({ ...form, bathState: e.target.value })}
              >
                <option value="good">Bom</option>
                <option value="caution">Precaução</option>
                <option value="avoid">Evitar</option>
                <option value="danger">Perigoso</option>
              </select>
            </label>
          )}
        </div>
        {form.mode === "surf" && (
          <label className={label}>
            Nível do parecer
            <select
              className={input}
              value={form.surfLevel}
              onChange={(e) => setForm({ ...form, surfLevel: e.target.value })}
            >
              <option>Iniciante</option>
              <option>Intermédio</option>
              <option>Avançado</option>
            </select>
          </label>
        )}
        {(["pt", "en", "fr", "es"] as const).map((lang) => (
          <label key={lang} className={label}>
            Nota curta ({lang.toUpperCase()}){lang === "pt" ? " *" : ""}
            <textarea
              className={input}
              rows={2}
              maxLength={280}
              value={form.note[lang]}
              onChange={(e) => setForm({ ...form, note: { ...form.note, [lang]: e.target.value } })}
            />
          </label>
        ))}
        <label className={label}>
          Justificação (obrigatória para contrariar spot sem onda)
          <textarea
            className={input}
            rows={2}
            maxLength={500}
            value={form.justification}
            onChange={(e) => setForm({ ...form, justification: e.target.value })}
          />
        </label>
        <label className={label}>
          Autor visível
          <input
            className={input}
            value={form.authorLabel}
            onChange={(e) => setForm({ ...form, authorLabel: e.target.value })}
          />
        </label>
        <div className="grid grid-cols-1 gap-3">
          <label className={label}>
            Início
            <input
              className={input}
              type="datetime-local"
              value={form.startsAt}
              onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
            />
          </label>
          <label className={label}>
            Fim (máx. 48 h)
            <input
              className={input}
              type="datetime-local"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
          </label>
        </div>
        <button
          className={`${button} w-full`}
          disabled={busy}
          onClick={() =>
            void run(
              () =>
                createManualAssessment({
                  data: {
                    ...form,
                    surfRating: form.mode === "surf" ? form.surfRating : null,
                    surfLevel: form.mode === "surf" ? form.surfLevel : null,
                    bathState: form.mode === "banho" ? form.bathState : null,
                    justification: form.justification || undefined,
                    note: {
                      pt: form.note.pt,
                      en: form.note.en || undefined,
                      fr: form.note.fr || undefined,
                      es: form.note.es || undefined,
                    },
                    startsAt: new Date(form.startsAt).toISOString(),
                    expiresAt: new Date(form.expiresAt).toISOString(),
                  },
                }),
              "Parecer publicado dentro da validade.",
            )
          }
        >
          Publicar parecer
        </button>
      </Card>

      <Card title="Pareceres recentes">
        {state.manual.length === 0 && <p className="text-muted-foreground">Ainda nenhum.</p>}
        {state.manual.map((item: ManualAssessment) => (
          <article key={item.id} className="rounded-2xl bg-muted p-3">
            <p className="font-bold">
              {BEACHES.find((b) => b.id === item.beachId)?.name ?? item.beachId} · {item.mode} ·{" "}
              {item.revokedAt ? "revogado" : isManualActive(item) ? "ativo" : "expirado/futuro"}
            </p>
            <p>{item.note.pt}</p>
            <p className="text-sm text-muted-foreground">
              Até {new Date(item.expiresAt).toLocaleString("pt-PT", { timeZone: "Europe/Lisbon" })}{" "}
              · {item.authorLabel}
            </p>
            {!item.revokedAt && (
              <button
                className={`${ghost} mt-2`}
                disabled={busy}
                onClick={() =>
                  void run(
                    () => revokeManualAssessment({ data: { id: item.id } }),
                    "Parecer revogado.",
                  )
                }
              >
                Revogar
              </button>
            )}
          </article>
        ))}
      </Card>
    </div>
  );
}

function Feedback({
  state,
  run,
  busy,
}: {
  state: AdminState;
  run: (a: () => Promise<unknown>, s: string) => Promise<void>;
  busy: boolean;
}) {
  const [beachId, setBeachId] = useState("");
  const [status, setStatus] = useState("");
  const rows = state.feedback.filter(
    (f: any) => (!beachId || f.beach_id === beachId) && (!status || (f.status ?? "new") === status),
  );
  return (
    <Card title="Feedback das praias">
      <div className="grid grid-cols-2 gap-3">
        <label className={label}>
          Praia
          <select className={input} value={beachId} onChange={(e) => setBeachId(e.target.value)}>
            <option value="">Todas</option>
            {BEACHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Estado
          <select className={input} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos</option>
            <option value="new">Novo</option>
            <option value="reviewed">Visto</option>
            <option value="done">Tratado</option>
          </select>
        </label>
      </div>
      {rows.length === 0 && <p className="text-muted-foreground">Sem feedback neste filtro.</p>}
      {rows.map((row: any) => (
        <article key={row.id} className="rounded-2xl bg-muted p-3">
          <p className="font-bold">
            {row.beach_name} · {row.status ?? "new"}
          </p>
          <p className="text-sm text-muted-foreground">
            {new Date(row.created_at).toLocaleString("pt-PT", { timeZone: "Europe/Lisbon" })} ·{" "}
            {row.mode}
            {row.user_level ? ` · ${row.user_level}` : ""}
          </p>
          <p className="mt-1">
            Surf {row.surf_verdict ?? "—"}:{" "}
            {row.surf_correct === null ? "sem resposta" : row.surf_correct ? "certo" : "errado"} ·
            Banho {row.bath_verdict ?? "—"}:{" "}
            {row.bath_correct === null ? "sem resposta" : row.bath_correct ? "certo" : "errado"}
          </p>
          {row.message && <p className="mt-1">{row.message}</p>}
          {row.contact_email && <p className="text-sm">Contacto: {row.contact_email}</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            {(["reviewed", "done", "new"] as const).map((next) => (
              <button
                key={next}
                className={ghost}
                disabled={busy || (row.status ?? "new") === next}
                onClick={() =>
                  void run(
                    () => updateFeedback({ data: { id: row.id, status: next } }),
                    "Feedback atualizado.",
                  )
                }
              >
                {next === "reviewed"
                  ? "Marcar visto"
                  : next === "done"
                    ? "Marcar tratado"
                    : "Reabrir"}
              </button>
            ))}
          </div>
        </article>
      ))}
    </Card>
  );
}

function SeoSettings({
  state,
  run,
  busy,
}: {
  state: AdminState;
  run: (a: () => Promise<unknown>, s: string) => Promise<void>;
  busy: boolean;
}) {
  const [settings, setSettings] = useState<any>({
    contactEmail: state.settings?.contact_email ?? "",
    legalOwner: state.settings?.legal_owner ?? "",
    legalNotePt: state.settings?.legal_note_pt ?? "",
    legalNoteEn: state.settings?.legal_note_en ?? "",
  });
  const [seo, setSeo] = useState<any>({
    pageKey: "home",
    lang: "pt",
    slug: "praias-peniche",
    title: "",
    description: "",
  });
  useEffect(() => {
    const row = state.seo.find((r: any) => r.page_key === seo.pageKey && r.lang === seo.lang);
    if (row)
      setSeo({
        pageKey: row.page_key,
        lang: row.lang,
        slug: row.slug,
        title: row.title,
        description: row.description,
      });
  }, [seo.pageKey, seo.lang]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <Card title="Definições essenciais">
        <p className="text-sm text-muted-foreground">
          Campos vazios não inventam dados: a app mantém o contacto atual e o responsável por
          preencher até guardares valores reais.
        </p>
        <label className={label}>
          Email público
          <input
            className={input}
            type="email"
            value={settings.contactEmail}
            onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
          />
        </label>
        <label className={label}>
          Responsável legal
          <input
            className={input}
            value={settings.legalOwner}
            onChange={(e) => setSettings({ ...settings, legalOwner: e.target.value })}
          />
        </label>
        <label className={label}>
          Nota legal PT
          <textarea
            className={input}
            rows={3}
            value={settings.legalNotePt}
            onChange={(e) => setSettings({ ...settings, legalNotePt: e.target.value })}
          />
        </label>
        <label className={label}>
          Nota legal EN
          <textarea
            className={input}
            rows={3}
            value={settings.legalNoteEn}
            onChange={(e) => setSettings({ ...settings, legalNoteEn: e.target.value })}
          />
        </label>
        <button
          className={`${button} w-full`}
          disabled={busy}
          onClick={() => void run(() => saveSettings({ data: settings }), "Definições guardadas.")}
        >
          Guardar definições
        </button>
      </Card>

      <Card title="SEO por página e idioma">
        <p className="text-sm text-muted-foreground">
          Estrutura pronta para páginas indexáveis PT/EN/FR/ES. Sem domínio próprio, não promete
          indexação; os títulos atuais continuam como fallback.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>
            Página
            <select
              className={input}
              value={seo.pageKey}
              onChange={(e) => setSeo({ ...seo, pageKey: e.target.value })}
            >
              <option value="home">Início</option>
              <option value="beach">Praia</option>
              <option value="safety">Segurança</option>
              <option value="partners">Parceiros</option>
              <option value="privacy">Privacidade</option>
              <option value="terms">Termos</option>
            </select>
          </label>
          <label className={label}>
            Idioma
            <select
              className={input}
              value={seo.lang}
              onChange={(e) => setSeo({ ...seo, lang: e.target.value })}
            >
              <option value="pt">PT</option>
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="es">ES</option>
            </select>
          </label>
        </div>
        <label className={label}>
          Slug
          <input
            className={input}
            value={seo.slug}
            onChange={(e) => setSeo({ ...seo, slug: e.target.value })}
          />
        </label>
        <label className={label}>
          Título
          <input
            className={input}
            maxLength={90}
            value={seo.title}
            onChange={(e) => setSeo({ ...seo, title: e.target.value })}
          />
        </label>
        <label className={label}>
          Descrição
          <textarea
            className={input}
            rows={3}
            maxLength={220}
            value={seo.description}
            onChange={(e) => setSeo({ ...seo, description: e.target.value })}
          />
        </label>
        <button
          className={`${button} w-full`}
          disabled={busy}
          onClick={() => void run(() => saveSeo({ data: seo }), "SEO guardado.")}
        >
          Guardar SEO
        </button>
        {state.seo.map((row: any) => (
          <p key={`${row.page_key}-${row.lang}`} className="rounded-2xl bg-muted p-3 text-sm">
            <strong>
              {row.page_key}/{row.lang}
            </strong>{" "}
            · /{row.slug} · {row.title}
          </p>
        ))}
      </Card>
    </div>
  );
}

function Partners({
  state,
  run,
  busy,
}: {
  state: AdminState;
  run: (a: () => Promise<unknown>, s: string) => Promise<void>;
  busy: boolean;
}) {
  const [form, setForm] = useState<any>({
    name: "",
    category: "",
    beachId: null,
    descriptionPt: "",
    descriptionEn: "",
    url: "",
    active: false,
    sortOrder: 0,
  });
  return (
    <Card title="Parceiros (estrutura preparada)">
      <p className="text-sm text-muted-foreground">
        Desativado por defeito e sem ligação a vendas. Ativar aqui ainda não mostra o parceiro na
        app pública; isso fica para uma ronda aprovada.
      </p>
      <label className={label}>
        Nome
        <input
          className={input}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </label>
      <label className={label}>
        Categoria
        <input
          className={input}
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
      </label>
      <label className={label}>
        Praia associada
        <select
          className={input}
          value={form.beachId ?? ""}
          onChange={(e) => setForm({ ...form, beachId: e.target.value || null })}
        >
          <option value="">Nenhuma</option>
          {BEACHES.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Descrição PT
        <textarea
          className={input}
          rows={2}
          value={form.descriptionPt}
          onChange={(e) => setForm({ ...form, descriptionPt: e.target.value })}
        />
      </label>
      <label className={label}>
        Descrição EN
        <textarea
          className={input}
          rows={2}
          value={form.descriptionEn}
          onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
        />
      </label>
      <label className={label}>
        URL
        <input
          className={input}
          type="url"
          value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })}
        />
      </label>
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          className="size-5"
          checked={form.active}
          onChange={(e) => setForm({ ...form, active: e.target.checked })}
        />
        Ativo na base de dados (ainda não visível ao público)
      </label>
      <button
        className={`${button} w-full`}
        disabled={busy}
        onClick={() => void run(() => savePartner({ data: form }), "Parceiro guardado.")}
      >
        Guardar parceiro
      </button>
      {state.partners.map((row: any) => (
        <p key={row.id} className="rounded-2xl bg-muted p-3">
          <strong>{row.name}</strong> · {row.category} · {row.active ? "ativo na BD" : "desativado"}
        </p>
      ))}
    </Card>
  );
}
