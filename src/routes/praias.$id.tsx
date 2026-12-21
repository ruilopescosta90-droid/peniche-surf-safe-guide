import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, GraduationCap, MessageCircle, TriangleAlert } from "lucide-react";

import { ConditionsPanel, ConditionsUnavailable } from "@/components/ConditionsPanel";
import { RatingBadge } from "@/components/RatingBadge";
import { Button } from "@/components/ui/button";
import { getBeach } from "@/lib/beaches";
import { conditionsQuery } from "@/lib/conditions";
import { getPartner, whatsappUrl } from "@/lib/partners";
import { compassName, recommend } from "@/lib/surf";

export const Route = createFileRoute("/praias/$id")({
  loader: async ({ context, params }) => {
    const beach = getBeach(params.id);
    if (!beach) throw notFound();
    await context.queryClient.ensureQueryData(conditionsQuery);
    return { name: beach.name, summary: beach.summary };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Praia | Peniche Surf & Mar" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `${loaderData.name}: condições de surf agora | Peniche Surf & Mar`;
    const description = `${loaderData.summary} Ondas, vento, nível recomendado e escola de surf em ${loaderData.name}, Peniche.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: BeachNotFound,
  errorComponent: BeachError,
  component: BeachPage,
});

function BackLink() {
  return (
    <Link
      to="/"
      className="inline-flex h-12 items-center gap-2 rounded-full bg-ocean-foreground/15 px-4 text-base font-semibold"
    >
      <ArrowLeft className="size-5" /> Praias
    </Link>
  );
}

function BeachNotFound() {
  return (
    <main className="px-5 pt-10 text-center">
      <h1 className="text-2xl font-bold">Praia não encontrada</h1>
      <Button asChild size="xl" className="mt-6 w-full">
        <Link to="/">Ver todas as praias</Link>
      </Button>
    </main>
  );
}

function BeachError() {
  return (
    <main className="px-5 pt-10 text-center">
      <h1 className="text-2xl font-bold">Não foi possível abrir esta praia</h1>
      <Button asChild size="xl" className="mt-6 w-full">
        <Link to="/">Voltar às praias</Link>
      </Button>
    </main>
  );
}

function BeachPage() {
  const { id } = Route.useParams();
  const beach = getBeach(id);
  const { data: result, refetch } = useSuspenseQuery(conditionsQuery);
  if (!beach) return <BeachNotFound />;

  const rec = result.ok ? recommend(beach, result.data) : null;
  const school = getPartner(beach.schoolId);

  return (
    <main>
      <header className="rounded-b-[2rem] bg-ocean px-5 pb-6 pt-[calc(1rem+env(safe-area-inset-top))] text-ocean-foreground">
        <BackLink />
        <h1 className="mt-4 text-3xl font-extrabold">{beach.name}</h1>
        <p className="mt-1 text-sm font-medium opacity-90">
          {beach.area} · Fundo: {beach.bottom.toLowerCase()}
        </p>
        <div className="mt-4">
          {result.ok ? (
            <ConditionsPanel data={result.data} />
          ) : (
            <ConditionsUnavailable onRetry={() => void refetch()} />
          )}
        </div>
      </header>

      <div className="grid gap-4 px-4 pt-5">
        {rec && result.ok && (
          <section className="rounded-3xl border border-border bg-card p-4 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Agora nesta praia</h2>
              <RatingBadge rating={rec.rating} className="px-4 py-1.5 text-base" />
            </div>
            <p className="mt-2 text-base">{rec.reason}</p>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-2xl bg-muted p-3">
                <dt className="font-medium text-muted-foreground">Nível recomendado</dt>
                <dd className="mt-0.5 text-lg font-bold">{rec.level}</dd>
              </div>
              <div className="rounded-2xl bg-muted p-3">
                <dt className="font-medium text-muted-foreground">Ondas na praia</dt>
                <dd className="mt-0.5 text-lg font-bold">
                  cerca de {rec.localWaveHeight.toFixed(1)} m
                </dd>
              </div>
              <div className="col-span-2 rounded-2xl bg-muted p-3">
                <dt className="font-medium text-muted-foreground">Vento</dt>
                <dd className="mt-0.5 text-lg font-bold">
                  {compassName(result.data.windDirection)}, {Math.round(result.data.windSpeed)}{" "}
                  km/h ({rec.windFit})
                </dd>
              </div>
            </dl>
          </section>
        )}

        {school?.whatsapp && (
          <section className="rounded-3xl border-2 border-sun bg-card p-4 shadow-card">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
              <GraduationCap className="size-5 text-sun" /> Escola Recomendada nesta Praia
            </p>
            <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <img
                src={school.photo}
                alt={school.name}
                width={960}
                height={720}
                className="size-20 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0">
                <h2 className="text-xl font-bold">{school.name}</h2>
                <p className="mt-0.5 text-sm text-foreground/90">{school.description}</p>
              </div>
            </div>
            <Button asChild variant="whatsapp" size="xl" className="mt-4 w-full">
              <a
                href={whatsappUrl(
                  school.whatsapp,
                  `Olá! Vi a ${school.name} na app Peniche Surf & Mar e queria marcar uma aula em ${beach.name}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle /> Contactar por WhatsApp
              </a>
            </Button>
          </section>
        )}

        <section className="rounded-3xl border border-border bg-card p-4 shadow-card">
          <h2 className="text-xl font-bold">Sobre a praia</h2>
          <p className="mt-2 text-base text-foreground/90">{beach.description}</p>
          <h3 className="mt-4 flex items-center gap-2 text-base font-bold">
            <TriangleAlert className="size-5 text-rating-dificil" /> Atenção
          </h3>
          <ul className="mt-2 grid gap-2 text-base">
            {beach.cautions.map((c) => (
              <li key={c} className="rounded-2xl bg-muted p-3">
                {c}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
