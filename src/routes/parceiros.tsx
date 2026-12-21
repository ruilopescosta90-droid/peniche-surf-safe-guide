import { createFileRoute } from "@tanstack/react-router";

import { AdvertiseForm } from "@/components/AdvertiseForm";
import { PartnerCard } from "@/components/PartnerCard";
import { CATEGORIES, PARTNERS } from "@/lib/partners";

const DESCRIPTION =
  "Escolas de surf, alojamento, restaurantes, cafés e surf shops em Peniche, com ofertas e cupões para mostrar no local.";

export const Route = createFileRoute("/parceiros")({
  head: () => ({
    meta: [
      { title: "Parceiros locais em Peniche | Peniche Surf & Mar" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Parceiros locais em Peniche" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartnersPage,
});

function PartnersPage() {
  return (
    <main>
      <header className="rounded-b-[2rem] bg-ocean px-5 pb-6 pt-[calc(1.5rem+env(safe-area-inset-top))] text-ocean-foreground">
        <h1 className="text-3xl font-extrabold">Parceiros</h1>
        <p className="mt-1 text-sm font-medium opacity-90">
          Negócios locais com ofertas para quem usa a app.
        </p>
        <nav aria-label="Categorias" className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
          {CATEGORIES.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className="flex h-12 shrink-0 items-center rounded-full bg-ocean-foreground/15 px-4 text-base font-semibold"
            >
              {c.label}
            </a>
          ))}
        </nav>
      </header>

      <div className="grid gap-8 px-4 pt-6">
        {CATEGORIES.map((c) => (
          <section key={c.id} id={c.id} className="scroll-mt-4">
            <h2 className="px-1 text-2xl font-bold">{c.label}</h2>
            <div className="mt-3 grid gap-4">
              {PARTNERS.filter((p) => p.category === c.id).map((p) => (
                <PartnerCard key={p.id} partner={p} />
              ))}
            </div>
          </section>
        ))}
        <AdvertiseForm />
      </div>
    </main>
  );
}
