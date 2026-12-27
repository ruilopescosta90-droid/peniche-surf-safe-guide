import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n } from "@/lib/i18n";
import { MESSAGES } from "@/lib/messages";
import { langOf, pageMeta } from "@/lib/page-meta";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/privacidade")({
  head: ({ matches }) => ({ meta: pageMeta("privacy", langOf(matches)) }),
  component: PrivacyPage,
});

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-card p-4 shadow-card">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-3 grid gap-3 text-base">{children}</div>
    </section>
  );
}

function PrivacyPage() {
  const { t, lang } = useI18n();
  const p = t.privacy;
  const date = new Intl.DateTimeFormat(MESSAGES[lang].htmlLang, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${SITE.privacyUpdated}T00:00:00Z`));

  return (
    <main>
      <header className="rounded-b-[2rem] bg-ocean px-5 pb-6 pt-[calc(1.5rem+env(safe-area-inset-top))] text-ocean-foreground">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h1 className="min-w-0 text-3xl font-extrabold">{p.title}</h1>
          <LanguageSwitcher tone="ocean" />
        </div>
        <p className="mt-1 text-sm font-medium opacity-90">{p.intro}</p>
      </header>

      <div className="grid gap-4 px-4 pb-6 pt-5">
        {p.sections.map((section) => (
          <Card key={section.title} title={section.title}>
            {section.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </Card>
        ))}
        <Card title={p.contactTitle}>
          <p>{SITE.contactEmail ? p.contactEmail(SITE.contactEmail) : p.contactForm}</p>
        </Card>
        <p className="text-center text-sm text-muted-foreground">{p.updated(date)}</p>
        <Link to="/termos" className="mx-auto text-sm font-medium underline underline-offset-4">
          {t.terms.link}
        </Link>
        <Link
          to="/"
          className="mx-auto inline-flex min-h-11 items-center gap-2 text-base font-semibold underline underline-offset-4"
        >
          <ArrowLeft className="size-4" /> {p.back}
        </Link>
      </div>
    </main>
  );
}
