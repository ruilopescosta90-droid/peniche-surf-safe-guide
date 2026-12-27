import { cn } from "@/lib/utils";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  label: string;
  value: T | null;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
  className?: string;
  /** Lower segmented control for the compact map header. */
  compact?: boolean;
}

/** Large segmented control used for activity mode and surfer level. */
export function ModeSelector<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
  compact = false,
}: Props<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex rounded-full border border-border bg-card/95 p-1 shadow-card backdrop-blur-md",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-w-0 flex-1 rounded-full px-2 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              compact ? "min-h-9 text-[13px]" : "min-h-11 text-sm",
              active ? "bg-primary text-primary-foreground" : "text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
