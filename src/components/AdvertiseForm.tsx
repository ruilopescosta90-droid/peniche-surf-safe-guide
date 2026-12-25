import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CircleCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { track } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n";
import { submitPartnerInquiry } from "@/lib/inquiry.functions";
import { INQUIRY_CATEGORIES, inquirySchema } from "@/lib/inquiry.schema";

const EMPTY = {
  name: "",
  businessName: "",
  category: "Escola de Surf",
  email: "",
  phone: "",
  message: "",
  consent: false as boolean,
  trap: "",
};

type TextKey = Exclude<keyof typeof EMPTY, "consent">;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Beach the visitor came from; its name is written into the message. */
  beachName: string | null;
}

export function AdvertiseForm({ open, onOpenChange, beachName }: Props) {
  const { t } = useI18n();
  const [values, setValues] = useState(() => ({
    ...EMPTY,
    message: beachName ? t.form.beachPrefill(beachName) : "",
  }));
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const submit = useServerFn(submitPartnerInquiry);
  const mutation = useMutation({ mutationFn: submit });

  const set = (key: TextKey) => (value: string) => setValues((v) => ({ ...v, [key]: value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    const parsed = inquirySchema.safeParse(values);
    if (!parsed.success) {
      const field = parsed.error.issues[0]?.path[0];
      setError(
        field === "name" || field === "businessName" || field === "email" || field === "consent"
          ? t.form.errors[field]
          : t.form.errors.other,
      );
      return;
    }
    setError(null);
    mutation.mutate(
      { data: parsed.data },
      {
        onSuccess: (res) => {
          if (res.ok) {
            track("partner-inquiry-sent", { category: parsed.data.category });
            setSent(true);
            setValues(EMPTY);
          } else {
            setError(res.reason === "tooMany" ? t.form.errors.tooMany : t.form.errors.failed);
          }
        },
        onError: () => setError(t.form.errors.failed),
      },
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setSent(false);
          setError(null);
        }
      }}
    >
      <DialogContent className="max-h-[92dvh] max-w-sm overflow-y-auto rounded-3xl">
        {sent ? (
          <div className="py-6 text-center">
            <CircleCheck className="mx-auto size-14 text-rating-ideal" />
            <DialogTitle className="mt-4 text-2xl">{t.form.sentTitle}</DialogTitle>
            <DialogDescription className="mt-2 text-base">{t.form.sentText}</DialogDescription>
            <Button size="xl" className="mt-6 w-full" onClick={() => onOpenChange(false)}>
              {t.form.close}
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">{t.form.title}</DialogTitle>
              <DialogDescription className="text-base">{t.form.description}</DialogDescription>
            </DialogHeader>
            <form onSubmit={onSubmit} className="grid gap-4" noValidate>
              <div className="grid gap-1.5">
                <Label htmlFor="inq-name">{t.form.name}</Label>
                <Input
                  id="inq-name"
                  className="h-12 text-base"
                  autoComplete="name"
                  maxLength={100}
                  value={values.name}
                  onChange={(e) => set("name")(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inq-business">{t.form.business}</Label>
                <Input
                  id="inq-business"
                  className="h-12 text-base"
                  autoComplete="organization"
                  maxLength={120}
                  value={values.businessName}
                  onChange={(e) => set("businessName")(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inq-category">{t.form.category}</Label>
                <Select value={values.category} onValueChange={set("category")}>
                  <SelectTrigger id="inq-category" className="h-12 text-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INQUIRY_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c} className="py-3 text-base">
                        {t.form.categories[c]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inq-email">{t.form.email}</Label>
                <Input
                  id="inq-email"
                  type="email"
                  inputMode="email"
                  className="h-12 text-base"
                  autoComplete="email"
                  maxLength={255}
                  value={values.email}
                  onChange={(e) => set("email")(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inq-phone">{t.form.phone}</Label>
                <Input
                  id="inq-phone"
                  type="tel"
                  inputMode="tel"
                  className="h-12 text-base"
                  autoComplete="tel"
                  maxLength={30}
                  value={values.phone}
                  onChange={(e) => set("phone")(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inq-message">{t.form.message}</Label>
                <Textarea
                  id="inq-message"
                  className="min-h-24 text-base"
                  maxLength={1000}
                  value={values.message}
                  onChange={(e) => set("message")(e.target.value)}
                />
              </div>
              <div className="flex items-start gap-3">
                <Checkbox
                  id="inq-consent"
                  className="mt-0.5 size-6"
                  checked={values.consent}
                  onCheckedChange={(checked) =>
                    setValues((v) => ({ ...v, consent: checked === true }))
                  }
                />
                <Label htmlFor="inq-consent" className="text-sm font-normal leading-snug">
                  {t.form.consentText}{" "}
                  <a
                    href="/privacidade"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline underline-offset-4"
                  >
                    {t.form.consentLink}
                  </a>
                  .
                </Label>
              </div>
              <div className="hidden" aria-hidden>
                <label htmlFor="inq-website">Website</label>
                <input
                  id="inq-website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.trap}
                  onChange={(e) => set("trap")(e.target.value)}
                />
              </div>
              {error && (
                <p role="alert" className="text-sm font-semibold text-destructive">
                  {error}
                </p>
              )}
              <Button type="submit" size="xl" disabled={mutation.isPending}>
                {mutation.isPending ? t.form.sending : t.form.send}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
