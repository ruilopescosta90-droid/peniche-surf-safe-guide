import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { ConditionsPanel, ConditionsUnavailable } from "@/components/ConditionsPanel";
import { RatingBadge } from "@/components/RatingBadge";
import { BEACHES } from "@/lib/beaches";
import { conditionsQuery } from "@/lib/conditions";
import { recommend } from "@/lib/surf";

const DESCRIPTION =
  "Altura da onda, período, direção e vento em tempo real para Supertubos, Cantinho da Baía, Lagido, Molhe Leste, Consolação e Porto Batel.";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(conditionsQuery),
  head: () => ({
    meta: [
      { title: "Praias de Peniche: condições de surf agora | Peniche Surf & Mar" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Praias de Peniche: condições de surf agora" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: result, refetch } = useSuspenseQuery(conditionsQuery);

  return (
    <main>
      <header className="rounded-b-[2rem] bg-ocean px-5 pb-6 pt-[calc(1.5rem+env(safe-area-inset-top))] text-ocean-foreground">
        <h1 className="text-3xl font-extrabold">Peniche Surf & Mar</h1>
        <p className="mt-1 text-sm font-medium opacity-90">
          {result.ok
            ? `Mar ao largo de Peniche, atualizado às ${result.data.updatedAt}`
            : "Condições do mar em Peniche"}
        </p>
        <div className="mt-4">
          {result.ok ? (
            <ConditionsPanel data={result.data} />
          ) : (
            <ConditionsUnavailable onRetry={() => void refetch()} />
          )}
        </div>
      </header>

      <section className="px-4 pt-6">
        <h2 className="px-1 text-xl font-bold">Praias</h2>
        <ul className="mt-3 grid gap-3">
          {BEACHES.map((beach) => {
            const rec = result.ok ? recommend(beach, result.data) : null;
            return (
              <li key={beach.id}>
                <Link
                  to="/praias/$id"
                  params={{ id: beach.id }}
                  className="grid min-h-24 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border border-border bg-card p-4 shadow-card transition-transform active:scale-[0.98]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-bold">{beach.name}</h3>
                      {rec && <RatingBadge rating={rec.rating} />}
                    </div>
                    <p className="mt-1 text-sm font-medium text-muted-foreground">
                      {rec
                        ? `${rec.level} · ondas de ${rec.localWaveHeight.toFixed(1)} m`
                        : beach.area}
                    </p>
                    <p className="mt-1 text-base text-foreground/90">
                      {rec ? rec.reason : beach.summary}
                    </p>
                  </div>
                  <ChevronRight className="size-6 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 px-1 text-xs text-muted-foreground">
          Dados do mar e do vento: Open-Meteo. A recomendação é uma estimativa simples. Olha
          sempre para o mar antes de entrar.
        </p>
      </section>
    </main>
  );
}
