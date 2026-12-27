import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Anchor, ArrowDown, ArrowUp, Phone } from "lucide-react";
import type { ReactNode } from "react";

import { ForecastPending } from "@/components/ForecastPending";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { BEACHES } from "@/lib/beaches";
import { conditionsQuery } from "@/lib/conditions";
import { useI18n } from "@/lib/i18n";
import { langOf, pageMeta } from "@/lib/page-meta";
import { formatClock } from "@/lib/surf";

export const Route = createFileRoute("/seguranca")({
  loader: ({ context }) => context.queryClient.ensureQueryData(conditionsQuery),
  pendingComponent: ForecastPending,
  head: ({ matches }) => ({ meta: pageMeta("safety", langOf(matches)) }),
  component: SafetyPage,
});

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-card p-4 shadow-card">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-3 grid gap-3 text-base">{children}</div>
    </section>
  );
}

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="grid gap-2">
      {items.map((item, i) => (
        <li
          key={item}
          className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl bg-muted p-3"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
            {i + 1}
          </span>
          <span className="self-center">{item}</span>
        </li>
      ))}
    </ol>
  );
}

function SafetyPage() {
  const { data: result } = useSuspenseQuery(conditionsQuery);
  const { t } = useI18n();
  const s = t.safety;
  const rock = BEACHES.filter((b) => b.bottom && b.bottom !== "Areia").map((b) => b.name);
  const sand = BEACHES.filter((b) => b.bottom === "Areia").map((b) => b.name);

  return (
    <main>
      <header className="rounded-b-[2rem] bg-ocean px-5 pb-6 pt-[calc(1.5rem+env(safe-area-inset-top))] text-ocean-foreground">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h1 className="min-w-0 text-3xl font-extrabold">{s.title}</h1>
          <LanguageSwitcher tone="ocean" />
        </div>
        <p className="mt-1 text-sm font-medium opacity-90">{s.subtitle}</p>
      </header>

      <div className="grid gap-4 px-4 pt-5">
        <section aria-label={s.emergency} className="grid gap-3">
          <Button asChild variant="destructive" size="xl" className="h-20 w-full text-xl">
            <a href="tel:112">
              <Phone className="size-7!" /> {s.call112}
            </a>
          </Button>
          <Button asChild variant="outline" size="xl" className="h-16 w-full border-2">
            <a href="tel:+351262790330">
              <Anchor /> {s.capitania}
            </a>
          </Button>
          <p className="px-1 text-sm text-muted-foreground">{s.capitaniaNote}</p>
        </section>

        <Card title={s.tidesTitle}>
          {result.ok && result.data.tides.length > 0 ? (
            <ul className="grid grid-cols-2 gap-2">
              {result.data.tides.map((tide) => (
                <li key={`${tide.type}-${tide.minutes}`} className="rounded-2xl bg-muted p-3">
                  <p className="flex items-center gap-1 text-sm font-semibold text-muted-foreground">
                    {tide.type === "Preia-mar" ? (
                      <ArrowUp className="size-4" />
                    ) : (
                      <ArrowDown className="size-4" />
                    )}
                    {t.tide[tide.type]}
                  </p>
                  <p className="mt-0.5 text-2xl font-bold">{formatClock(tide.minutes)}</p>
                  <p className="text-sm text-muted-foreground">{t.day[tide.day]}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>{s.tidesFailed}</p>
          )}
          <p className="text-sm text-muted-foreground">{s.tidesNote}</p>
        </Card>

        <Card title={s.bottomTitle}>
          <div className="rounded-2xl bg-muted p-3">
            <h3 className="font-bold">{s.rockTitle}</h3>
            <p className="mt-1">{s.rockText}</p>
            <p className="mt-2 text-sm font-semibold text-muted-foreground">
              {s.rockList(rock.join(", "))}
            </p>
          </div>
          <div className="rounded-2xl bg-muted p-3">
            <h3 className="font-bold">{s.sandTitle}</h3>
            <p className="mt-1">{s.sandText}</p>
            <p className="mt-2 text-sm font-semibold text-muted-foreground">
              {s.sandList(sand.join(", "))}
            </p>
          </div>
        </Card>

        <Card title={s.ripSpotTitle}>
          <p>{s.ripIntro}</p>
          <ul className="grid gap-2">
            {s.ripSigns.map((sign) => (
              <li key={sign} className="rounded-2xl bg-muted p-3">
                {sign}
              </li>
            ))}
          </ul>
        </Card>

        <Card title={s.ripExitTitle}>
          <Steps items={s.ripSteps} />
          <p className="text-sm text-muted-foreground">{s.ripNote}</p>
        </Card>

        <p className="pb-2 text-center">
          <Link to="/privacidade" className="text-sm font-medium underline underline-offset-4">
            {t.privacy.link}
          </Link>
          <Link to="/termos" className="text-sm font-medium underline underline-offset-4">
            {t.terms.link}
          </Link>
        </p>
      </div>
    </main>
  );
}
