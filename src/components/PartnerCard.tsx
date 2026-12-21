import { Check, Copy, MapPin, Navigation, Ticket } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { directionsUrl, type Partner } from "@/lib/partners";

export function PartnerCard({ partner }: { partner: Partner }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(partner.offer.code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
      <img
        src={partner.photo}
        alt={partner.name}
        loading="lazy"
        width={960}
        height={720}
        className="aspect-[16/10] w-full object-cover"
      />
      <div className="p-4">
        <h3 className="text-xl font-bold">{partner.name}</h3>
        <p className="mt-0.5 flex items-center gap-1 text-sm font-medium text-muted-foreground">
          <MapPin className="size-4" /> {partner.place}
        </p>
        <p className="mt-2 text-base text-foreground/90">{partner.description}</p>
        <div className="mt-4 grid gap-2">
          <Dialog onOpenChange={(open) => !open && setCopied(false)}>
            <DialogTrigger asChild>
              <Button variant="sun" size="xl" className="w-full">
                <Ticket /> Ver Oferta / Cupão
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm rounded-3xl">
              <DialogHeader>
                <DialogTitle className="text-xl">{partner.name}</DialogTitle>
                <DialogDescription className="text-base">{partner.offer.title}</DialogDescription>
              </DialogHeader>
              <div className="rounded-2xl border-2 border-dashed border-sun bg-muted p-5 text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Código promocional
                </p>
                <p className="mt-2 break-all font-mono text-3xl font-bold tracking-wider">
                  {partner.offer.code}
                </p>
              </div>
              <p className="text-center text-sm text-muted-foreground">
                Mostra este código no local para usares a oferta.
              </p>
              <Button variant="outline" size="xl" onClick={copy}>
                {copied ? <Check /> : <Copy />} {copied ? "Código copiado" : "Copiar código"}
              </Button>
            </DialogContent>
          </Dialog>
          <Button asChild variant="outline" size="xl" className="w-full">
            <a href={directionsUrl(partner)} target="_blank" rel="noopener noreferrer">
              <Navigation /> Direções
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}
