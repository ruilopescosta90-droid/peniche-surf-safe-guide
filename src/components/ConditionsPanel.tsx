import { ArrowUp, Timer, Waves, Wind } from "lucide-react";
import type { ReactNode } from "react";

import type { Conditions } from "@/lib/conditions";
import { compassShort } from "@/lib/surf";

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl bg-ocean-foreground/15 p-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide opacity-90">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-2xl font-bold leading-tight">{value}</div>
    </div>
  );
}

function Arrow({ fromDeg }: { fromDeg: number }) {
  // The reading says where it comes FROM; the arrow shows where it is heading.
  return (
    <ArrowUp
      aria-hidden
      className="inline size-5"
      style={{ transform: `rotate(${fromDeg + 180}deg)` }}
    />
  );
}

export function ConditionsPanel({ data }: { data: Conditions }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Stat
        icon={<Waves className="size-4" />}
        label="Altura da onda"
        value={`${data.waveHeight.toFixed(1)} m`}
      />
      <Stat
        icon={<Timer className="size-4" />}
        label="Período"
        value={`${Math.round(data.wavePeriod)} s`}
      />
      <Stat
        icon={<Arrow fromDeg={data.waveDirection} />}
        label="Direção da onda"
        value={`${compassShort(data.waveDirection)} ${Math.round(data.waveDirection)}°`}
      />
      <Stat
        icon={<Wind className="size-4" />}
        label="Vento"
        value={
          <>
            {Math.round(data.windSpeed)} km/h{" "}
            <span className="text-lg">{compassShort(data.windDirection)}</span>
          </>
        }
      />
    </div>
  );
}

export function ConditionsUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-2xl bg-ocean-foreground/15 p-4">
      <p className="font-semibold">Não foi possível carregar as condições do mar.</p>
      <p className="mt-1 text-sm opacity-90">Verifica a ligação à internet e tenta outra vez.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 h-12 w-full rounded-xl bg-ocean-foreground font-semibold text-foreground dark:text-background"
      >
        Tentar outra vez
      </button>
    </div>
  );
}
