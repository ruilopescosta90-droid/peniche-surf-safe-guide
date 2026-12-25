import { useI18n } from "@/lib/i18n";
import { LANGS } from "@/lib/messages";
import { cn } from "@/lib/utils";

const TONES = {
  floating: {
    group: "border border-border bg-card/95 text-foreground shadow-card backdrop-blur-md",
    active: "bg-primary text-primary-foreground",
  },
  ocean: {
    group: "bg-ocean-foreground/15 text-ocean-foreground",
    active: "bg-ocean-foreground text-ocean",
  },
};

export function LanguageSwitcher({
  tone,
  className,
}: {
  tone: keyof typeof TONES;
  className?: string;
}) {
  const { lang, setLang, t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t.language}
      className={cn("flex shrink-0 items-center rounded-full p-1", TONES[tone].group, className)}
    >
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          data-umami-event="language"
          data-umami-event-lang={l}
          aria-pressed={l === lang}
          onClick={() => setLang(l)}
          className={cn(
            "h-9 min-w-9 rounded-full px-1.5 text-xs font-bold uppercase transition-colors",
            l === lang && TONES[tone].active,
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
