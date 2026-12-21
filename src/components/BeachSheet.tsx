import { MessageCircle, Navigation, Timer, TriangleAlert, Waves, Wind } from "lucide-react";
import type { ReactNode } from "react";

import { RatingBadge } from "@/components/RatingBadge";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import type { Beach } from "@/lib/beaches";
import type { SlotConditions } from "@/lib/conditions";
import { directionsUrl, getPartner, whatsappUrl } from "@/lib/partners";
import {
  compassShort,
  formatDistance,
  formatNumber,
  slotLabel,
  type Recommendation,
  type Slot,
} from "@/lib/surf";

interface Props {
  beach: Beach | null;
  slot: Slot;
  sea: SlotConditions | null;
  rec: Recommendation | null;
  distance: number | null;
  onClose: () => void;
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-muted p-3">
      <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 text-xl font-bold leading-tight">{value}</dd>
    </div>
  );
}

export function BeachSheet({ beach, slot, sea, rec, distance, onClose }: Props) {
  const partner = beach ? getPartner(beach.partnerId) : undefined;

  return (
    <Drawer
      open={beach !== null}
      onOpenChange={(open) => !open && onClose()}
      shouldScaleBackground={false}
    >
      <DrawerContent className="mx-auto max-h-[88dvh] max-w-md rounded-t-3xl">
        {beach && (
          <div className="overflow-y-auto px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <DrawerTitle className="font-display text-2xl leading-tight">
                  {beach.name}
                </DrawerTitle>
                <DrawerDescription className="mt-1 text-base">
                  {distance !== null
                    ? formatDistance(distance)
                    : "Ativa a localização para veres a distância"}
                </DrawerDescription>
              </div>
              {rec && <RatingBadge rating={rec.rating} className="px-4 py-1.5 text-base" />}
            </div>

            {sea && rec ? (
              <>
                <p className="mt-3 text-base">
                  <span className="font-semibold">Previsão das {slotLabel(slot)}:</span>{" "}
                  {rec.reason} Nível recomendado: {rec.level}.
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-2">
                  <Stat
                    icon={<Waves className="size-4" />}
                    label="Altura da onda"
                    value={`${formatNumber(sea.waveHeight)} m`}
                  />
                  <Stat
                    icon={<Timer className="size-4" />}
                    label="Período"
                    value={`${Math.round(sea.wavePeriod)} s`}
                  />
                  <Stat
                    icon={<Wind className="size-4" />}
                    label="Vento"
                    value={`${compassShort(sea.windDirection)} · ${Math.round(sea.windSpeed)} km/h`}
                  />
                  <Stat
                    icon={<Waves className="size-4" />}
                    label="Ondulação"
                    value={`${compassShort(sea.swellDirection)} ${Math.round(sea.swellDirection)}°`}
                  />
                </dl>
                <p className="mt-2 text-sm text-muted-foreground">
                  Altura ao largo de Peniche. Nesta praia estimamos cerca de{" "}
                  {formatNumber(rec.localWaveHeight)} m.
                </p>
              </>
            ) : (
              <p className="mt-3 rounded-2xl bg-muted p-3 text-base">
                Não foi possível carregar a previsão do mar. Tenta mais tarde.
              </p>
            )}

            <div className="mt-4 rounded-2xl border-2 border-rating-medio bg-card p-3">
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                <TriangleAlert className="size-5 text-rating-dificil" /> Aviso de segurança
              </p>
              <p className="mt-1 text-base">{beach.warning}</p>
            </div>

            <Button asChild size="xl" className="mt-4 w-full">
              <a href={directionsUrl(beach)} target="_blank" rel="noopener noreferrer">
                <Navigation /> Abrir Direções no Google Maps
              </a>
            </Button>

            {partner?.whatsapp && (
              <section className="mt-4 rounded-3xl border-2 border-sun bg-card p-4">
                <p className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                  Escola / Parceiro Recomendado nesta Praia
                </p>
                <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                  <img
                    src={partner.photo}
                    alt={partner.name}
                    width={960}
                    height={720}
                    loading="lazy"
                    className="size-16 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold">{partner.name}</h3>
                    <p className="text-sm text-foreground/90">{partner.description}</p>
                  </div>
                </div>
                <Button asChild variant="whatsapp" size="xl" className="mt-3 w-full">
                  <a
                    href={whatsappUrl(
                      partner.whatsapp,
                      `Olá! Vi a ${partner.name} na app Peniche Surf & Mar e queria marcar uma aula em ${beach.name}.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle /> Contactar por WhatsApp
                  </a>
                </Button>
              </section>
            )}

            <p className="mt-4 text-center text-xs text-muted-foreground">
              Dados meteorológicos atualizados automaticamente via Open-Meteo
            </p>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
