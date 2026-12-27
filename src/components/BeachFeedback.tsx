import { useServerFn } from "@tanstack/react-start";
import { ChevronDown, CircleCheck } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { track } from "@/lib/analytics";
import { submitBeachFeedback } from "@/lib/beach-feedback.functions";
import {
  buildBeachFeedbackPayload,
  type BeachFeedbackAnswers,
  type BeachFeedbackContext,
} from "@/lib/beach-feedback.payload";
import { beachFeedbackSchema } from "@/lib/beach-feedback.schema";
import { useI18n } from "@/lib/i18n";

type Props = BeachFeedbackContext;

const EMPTY: BeachFeedbackAnswers = {
  surfCorrect: null,
  bathCorrect: null,
  message: "",
  contactEmail: "",
  trap: "",
};

function YesNo({
  legend,
  name,
  value,
  yes,
  no,
  onChange,
}: {
  legend: string;
  name: string;
  value: boolean | null;
  yes: string;
  no: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-base font-semibold">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: yes, next: true },
          { label: no, next: false },
        ].map((option) => (
          <label
            key={option.label}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-2xl border border-border bg-background px-3 text-base font-semibold has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={value === option.next}
              onChange={() => onChange(option.next)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function BeachFeedback(props: Props) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<BeachFeedbackAnswers>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const panelId = useId();
  const submit = useServerFn(submitBeachFeedback);
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const payload = buildBeachFeedbackPayload(props, lang, answers);
    const parsed = beachFeedbackSchema.safeParse(payload);
    if (!parsed.success) {
      const field = parsed.error.issues[0]?.path[0];
      setError(field === "contactEmail" ? t.feedback.errors.email : t.feedback.errors.answer);
      return;
    }
    setError(null);
    setPending(true);
    try {
      const result = await submit({ data: parsed.data });
      if (result.ok) {
        track("beach-feedback-sent", { beach: props.beach.id });
        setSent(true);
        setAnswers(EMPTY);
      } else {
        setError(
          result.reason === "tooMany" ? t.feedback.errors.tooMany : t.feedback.errors.failed,
        );
      }
    } catch {
      setError(t.feedback.errors.failed);
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="mt-4 rounded-3xl border border-border bg-card p-4">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 w-full items-center justify-between gap-3 text-left font-display text-lg font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t.feedback.title}
        <ChevronDown
          aria-hidden="true"
          className={`size-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div id={panelId} className="mt-3">
          {sent ? (
            <div className="py-2 text-center" role="status">
              <CircleCheck className="mx-auto size-10 text-rating-ideal" aria-hidden="true" />
              <p className="mt-2 text-base font-bold">{t.feedback.sentTitle}</p>
              <p className="mt-1 text-base text-muted-foreground">{t.feedback.sentText}</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="grid gap-4" noValidate>
              <p className="text-sm text-muted-foreground">{t.feedback.intro}</p>
              <YesNo
                legend={t.feedback.surfQuestion}
                name={`${panelId}-surf`}
                value={answers.surfCorrect}
                yes={t.feedback.yes}
                no={t.feedback.no}
                onChange={(surfCorrect) => setAnswers((value) => ({ ...value, surfCorrect }))}
              />
              <YesNo
                legend={t.feedback.bathQuestion}
                name={`${panelId}-bath`}
                value={answers.bathCorrect}
                yes={t.feedback.yes}
                no={t.feedback.no}
                onChange={(bathCorrect) => setAnswers((value) => ({ ...value, bathCorrect }))}
              />
              <div className="grid gap-1.5">
                <Label htmlFor={`${panelId}-message`}>{t.feedback.message}</Label>
                <Textarea
                  id={`${panelId}-message`}
                  className="min-h-24 text-base"
                  maxLength={500}
                  placeholder={t.feedback.messagePlaceholder}
                  value={answers.message}
                  onChange={(event) =>
                    setAnswers((value) => ({ ...value, message: event.target.value }))
                  }
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor={`${panelId}-contact`}>{t.feedback.contact}</Label>
                <Input
                  id={`${panelId}-contact`}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className="h-12 text-base"
                  maxLength={255}
                  value={answers.contactEmail}
                  onChange={(event) =>
                    setAnswers((value) => ({ ...value, contactEmail: event.target.value }))
                  }
                />
                <p className="text-sm text-muted-foreground">
                  {t.feedback.contactNote}{" "}
                  <a
                    href="/privacidade"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline underline-offset-4"
                  >
                    {t.feedback.privacyLink}
                  </a>
                </p>
              </div>
              <div className="hidden" aria-hidden="true">
                <label htmlFor={`${panelId}-website`}>Website</label>
                <input
                  id={`${panelId}-website`}
                  tabIndex={-1}
                  autoComplete="off"
                  value={answers.trap}
                  onChange={(event) =>
                    setAnswers((value) => ({ ...value, trap: event.target.value }))
                  }
                />
              </div>
              {error && (
                <p role="alert" className="text-sm font-semibold text-destructive">
                  {error}
                </p>
              )}
              <Button type="submit" size="xl" disabled={pending}>
                {pending ? t.feedback.sending : t.feedback.send}
              </Button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
