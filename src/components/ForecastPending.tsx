import { useI18n } from "@/lib/i18n";

export function ForecastPending() {
  const { t } = useI18n();
  return (
    <main className="flex min-h-[60dvh] items-center justify-center px-4" aria-busy="true">
      <p
        role="status"
        className="rounded-3xl border border-border bg-card px-5 py-4 font-semibold shadow-card"
      >
        {t.home.loadingForecast}
      </p>
    </main>
  );
}
