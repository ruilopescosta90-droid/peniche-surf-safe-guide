import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Plus } from "lucide-react";
import { useState } from "react";

import { AdvertiseForm } from "@/components/AdvertiseForm";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { getBeach } from "@/lib/beaches";
import { useI18n } from "@/lib/i18n";
import { langOf, pageMeta } from "@/lib/page-meta";
import { CATEGORIES, SERVICES, serviceMapEmbedUrl } from "@/lib/partners";

interface ParceirosSearch {
  /** Beach whose "Vaga Exclusiva" opened the contact form. */
  praia?: string;
}

export const Route = createFileRoute("/parceiros")({
  validateSearch: (search: Record<string, unknown>): ParceirosSearch => {
    const praia = search["praia"];
    return typeof praia === "string" && praia ? { praia } : {};
  },
  head: ({ matches }) => ({ meta: pageMeta("partners", langOf(matches)) }),
  component: PartnersPage,
});

function PartnersPage() {
  const { t } = useI18n();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const beach = search.praia ? getBeach(search.praia) : undefined;
  const [opened, setOpened] = useState(false);

  const onOpenChange = (open: boolean) => {
    setOpened(open);
    if (!open && search.praia) {
      void navigate({ to: ".", search: {}, replace: true, resetScroll: false });
    }
  };

  return (
    <main>
      <header className="rounded-b-[2rem] bg-ocean px-5 pb-6 pt-[calc(1.5rem+env(safe-area-inset-top))] text-ocean-foreground">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h1 className="min-w-0 text-3xl font-extrabold">{t.partners.title}</h1>
          <LanguageSwitcher tone="ocean" />
        </div>
        <p className="mt-1 text-sm font-medium opacity-90">{t.partners.subtitle}</p>
        <nav
          aria-label={t.partners.categoriesLabel}
          className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1"
        >
          {CATEGORIES.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className="flex h-12 shrink-0 items-center rounded-full bg-ocean-foreground/15 px-4 text-base font-semibold"
            >
              {t.partners.category[id]}
            </a>
          ))}
        </nav>
      </header>

      <div className="grid gap-8 px-4 pt-6">
        {CATEGORIES.map((id) => (
          <section key={id} id={id} className="scroll-mt-4">
            <h2 className="px-1 text-2xl font-bold">{t.partners.category[id]}</h2>
            {id === "servicos" ? (
              <ul className="mt-3 grid gap-3">
                {SERVICES.map((service) => (
                  <li
                    key={service.mapsUrl}
                    className="overflow-hidden rounded-3xl border border-border bg-card shadow-card"
                  >
                    <iframe
                      title={`${t.partners.mapOf} ${service.name}`}
                      src={serviceMapEmbedUrl(service)}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-44 w-full border-0"
                      allowFullScreen
                    />
                    <div className="p-4">
                      <h3 className="text-lg font-bold">{service.name}</h3>
                      <p className="mt-0.5 text-sm font-medium text-muted-foreground">
                        {t.partners.serviceType[service.type]} · {service.address}
                      </p>
                      <Button asChild variant="outline" size="xl" className="mt-3 w-full border-2">
                        <a
                          href={service.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-umami-event="service-maps"
                          data-umami-event-service={service.name}
                        >
                          <MapPin /> {t.partners.openMaps}
                        </a>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border-2 border-dashed border-border bg-card p-4">
                <p className="min-w-0 text-base font-semibold text-muted-foreground">
                  {t.partners.invite}
                </p>
                <Button variant="outline" className="h-12 shrink-0" onClick={() => setOpened(true)}>
                  <Plus /> {t.partners.inviteButton}
                </Button>
              </div>
            )}
          </section>
        ))}

        <button
          type="button"
          onClick={() => setOpened(true)}
          className="mx-auto block min-h-12 px-4 text-center text-sm font-medium text-muted-foreground underline underline-offset-4"
        >
          {t.partners.advertise}
        </button>
      </div>

      <p className="px-4 pb-6 pt-2 text-center">
        <Link to="/privacidade" className="text-sm font-medium underline underline-offset-4">
          {t.privacy.link}
        </Link>{" "}
        ·{" "}
        <Link to="/termos" className="text-sm font-medium underline underline-offset-4">
          {t.terms.link}
        </Link>
      </p>

      <AdvertiseForm
        key={beach?.id ?? "geral"}
        open={opened || beach !== undefined}
        onOpenChange={onOpenChange}
        beachName={beach?.name ?? null}
      />
    </main>
  );
}
