import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Anchor, ArrowDown, ArrowUp, Phone } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { BEACHES } from "@/lib/beaches";
import { conditionsQuery } from "@/lib/conditions";
import { formatClock } from "@/lib/surf";

const DESCRIPTION =
  "Segurança balnear em Peniche: fundos de rocha e de areia, como sair de um agueiro, marés de hoje e contactos de emergência.";

export const Route = createFileRoute("/seguranca")({
  loader: ({ context }) => context.queryClient.ensureQueryData(conditionsQuery),
  head: () => ({
    meta: [
      { title: "Segurança no mar em Peniche | Peniche Surf & Mar" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Segurança no mar em Peniche" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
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
        <li key={item} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl bg-muted p-3">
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
  const rock = BEACHES.filter((b) => b.bottom && b.bottom !== "Areia").map((b) => b.name);
  const sand = BEACHES.filter((b) => b.bottom === "Areia").map((b) => b.name);

  return (
    <main>
      <header className="rounded-b-[2rem] bg-ocean px-5 pb-6 pt-[calc(1.5rem+env(safe-area-inset-top))] text-ocean-foreground">
        <h1 className="text-3xl font-extrabold">Segurança</h1>
        <p className="mt-1 text-sm font-medium opacity-90">
          O essencial para entrares e saíres do mar em segurança.
        </p>
      </header>

      <div className="grid gap-4 px-4 pt-5">
        <section aria-label="Emergência" className="grid gap-3">
          <Button asChild variant="destructive" size="xl" className="h-20 w-full text-xl">
            <a href="tel:112">
              <Phone className="size-7!" /> Ligar 112 (Emergência)
            </a>
          </Button>
          <Button asChild variant="outline" size="xl" className="h-16 w-full border-2">
            <a href="tel:+351262790330">
              <Anchor /> Capitania do Porto de Peniche
            </a>
          </Button>
          <p className="px-1 text-sm text-muted-foreground">
            Capitania: 262 790 330, dias úteis das 09:00 às 12:30 e das 14:00 às 16:00. Em caso de
            perigo, liga sempre primeiro para o 112.
          </p>
        </section>

        <Card title="Marés em Peniche">
          {result.ok && result.data.tides.length > 0 ? (
            <ul className="grid grid-cols-2 gap-2">
              {result.data.tides.map((t) => (
                <li key={`${t.type}-${t.minutes}`} className="rounded-2xl bg-muted p-3">
                  <p className="flex items-center gap-1 text-sm font-semibold text-muted-foreground">
                    {t.type === "Preia-mar" ? (
                      <ArrowUp className="size-4" />
                    ) : (
                      <ArrowDown className="size-4" />
                    )}
                    {t.type}
                  </p>
                  <p className="mt-0.5 text-2xl font-bold">{formatClock(t.minutes)}</p>
                  <p className="text-sm text-muted-foreground">{t.day}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>Não foi possível carregar as marés agora. Tenta mais tarde.</p>
          )}
          <p className="text-sm text-muted-foreground">
            Horas estimadas a partir do nível do mar previsto pela Open-Meteo. Confirma na tabela de marés oficial do Instituto Hidrográfico
            antes de sair.
          </p>
        </Card>

        <Card title="Fundo de rocha ou de areia?">
          <div className="rounded-2xl bg-muted p-3">
            <h3 className="font-bold">Fundo de rocha</h3>
            <p className="mt-1">
              A onda quebra sempre no mesmo sítio e a água pode ter poucos centímetros na maré
              vazia. Usa botas, nunca mergulhes de cabeça e cai sempre de costas, com os braços a
              proteger a cabeça.
            </p>
            <p className="mt-2 text-sm font-semibold text-muted-foreground">
              Com rocha em Peniche: {rock.join(", ")}.
            </p>
          </div>
          <div className="rounded-2xl bg-muted p-3">
            <h3 className="font-bold">Fundo de areia</h3>
            <p className="mt-1">
              É mais seguro para aprender, mas os bancos de areia mudam de sítio e criam agueiros.
              Ondas ocas podem atirar-te contra o fundo em pouca água.
            </p>
            <p className="mt-2 text-sm font-semibold text-muted-foreground">
              Com areia em Peniche: {sand.join(", ")}.
            </p>
          </div>
        </Card>

        <Card title="Como identificar um agueiro">
          <p>Um agueiro é uma corrente de retorno que puxa da praia para o largo. Procura:</p>
          <ul className="grid gap-2">
            {[
              "Uma faixa de água mais escura e calma entre zonas onde as ondas quebram.",
              "Espuma, algas ou areia a mover-se para fora, em direção ao mar.",
              "Água agitada ou ondulada num canal estreito.",
              "Um intervalo na linha de rebentação.",
            ].map((s) => (
              <li key={s} className="rounded-2xl bg-muted p-3">
                {s}
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Como sair de um agueiro">
          <Steps
            items={[
              "Mantém a calma e não lutes contra a corrente. Ela não te puxa para o fundo.",
              "Fica agarrado à prancha. É ela que te mantém a flutuar.",
              "Nada ou rema de lado, paralelo à praia, até saíres do canal.",
              "Quando sentires que a corrente abrandou, volta para a areia com a ajuda das ondas.",
              "Se não conseguires, flutua, levanta um braço e pede ajuda.",
            ]}
          />
          <p className="text-sm text-muted-foreground">
            Se vires alguém em dificuldade, não entres na água sem meios. Liga 112 e avisa o
            nadador-salvador.
          </p>
        </Card>
      </div>
    </main>
  );
}
