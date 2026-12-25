import { Check, ChevronDown, Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useI18n } from "@/lib/i18n";
import { LANGS, type Lang } from "@/lib/messages";
import { cn } from "@/lib/utils";

/** Each language in its own words, so a visitor can find theirs whatever the app shows. */
const NAMES: Record<Lang, string> = {
  pt: "Português",
  en: "English",
  fr: "Français",
  es: "Español",
};

/**
 * A single small button ("PT ▾") that opens the four languages. It takes a fraction of the
 * room the four-button switcher took over the map.
 */
export function LanguageMenu({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={t.language}
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 items-center gap-1 rounded-full border border-border bg-card/95 px-3 text-sm font-bold uppercase text-foreground shadow-card backdrop-blur-md"
      >
        <Globe className="size-4" />
        {lang}
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul className="absolute right-0 top-full z-20 mt-1 w-40 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          {LANGS.map((l) => (
            <li key={l}>
              <button
                type="button"
                lang={l}
                aria-current={l === lang ? "true" : undefined}
                data-umami-event="language"
                data-umami-event-lang={l}
                onClick={() => {
                  setLang(l);
                  setOpen(false);
                }}
                className={cn(
                  "flex h-11 w-full items-center justify-between px-4 text-left text-base",
                  l === lang ? "bg-muted font-bold" : "font-medium",
                )}
              >
                {NAMES[l]}
                {l === lang && <Check className="size-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
