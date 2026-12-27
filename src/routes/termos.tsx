import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n } from "@/lib/i18n";
import { langOf, pageMeta } from "@/lib/page-meta";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/termos")({
  head: ({ matches }) => ({ meta: pageMeta("terms", langOf(matches)) }),
  component: TermsPage,
});

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-card p-4 shadow-card">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-3 grid gap-3 text-base">{children}</div>
    </section>
  );
}

function TermsPage() {
  const { t } = useI18n();
  const terms = t.terms;

  return (
    <main>
      <header className="rounded-b-[2rem] bg-ocean px-5 pb-6 pt-[calc(1.5rem+env(safe-area-inset-top))] text-ocean-foreground">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h1 className="min-w-0 text-3xl font-extrabold">{terms.title}</h1>
          <LanguageSwitcher tone="ocean" />
        </div>
        <p className="mt-1 text-sm font-medium opacity-90">{terms.intro}</p>
      </header>

      <div className="grid gap-4 px-4 pb-6 pt-5">
        {terms.sections.map((section) => (
          <Card key={section.title} title={section.title}>
            {section.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </Card>
        ))}
        <Card title={t.privacy.contactTitle}>
          <p>
            <a className="underline underline-offset-4" href={`mailto:${SITE.contactEmail}`}>
              {SITE.contactEmail}
            </a>
          </p>
          <p>
            <a
              className="underline underline-offset-4"
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
            >
              Open-Meteo
            </a>{" "}
            ·{" "}
            <a
              className="underline underline-offset-4"
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
            >
              CC BY 4.0
            </a>
          </p>
        </Card>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/privacidade" className="text-sm font-medium underline underline-offset-4">
            {t.privacy.link}
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 text-base font-semibold underline underline-offset-4"
          >
            <ArrowLeft className="size-4" /> {terms.back}
          </Link>
        </div>
      </div>
    </main>
  );
}
