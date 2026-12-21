import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CircleCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { submitPartnerInquiry } from "@/lib/inquiry.functions";
import { INQUIRY_CATEGORIES, inquirySchema } from "@/lib/inquiry.schema";

const EMPTY = {
  name: "",
  businessName: "",
  category: "Escola de Surf",
  email: "",
  phone: "",
  message: "",
  trap: "",
};

export function AdvertiseForm() {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const submit = useServerFn(submitPartnerInquiry);
  const mutation = useMutation({ mutationFn: submit });

  const set = (key: keyof typeof EMPTY) => (value: string) =>
    setValues((v) => ({ ...v, [key]: value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    const parsed = inquirySchema.safeParse(values);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Verifica os campos do formulário.");
      return;
    }
    setError(null);
    mutation.mutate(
      { data: parsed.data },
      {
        onSuccess: (res) => {
          if (res.ok) {
            setSent(true);
            setValues(EMPTY);
          } else {
            setError("Não foi possível enviar o pedido. Tenta outra vez.");
          }
        },
        onError: () => setError("Não foi possível enviar o pedido. Tenta outra vez."),
      },
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setSent(false);
          setError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="mx-auto block min-h-12 px-4 text-center text-sm font-medium text-muted-foreground underline underline-offset-4"
        >
          Tens um negócio em Peniche? Anuncia aqui
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] max-w-sm overflow-y-auto rounded-3xl">
        {sent ? (
          <div className="py-6 text-center">
            <CircleCheck className="mx-auto size-14 text-rating-ideal" />
            <DialogTitle className="mt-4 text-2xl">Pedido enviado</DialogTitle>
            <DialogDescription className="mt-2 text-base">
              Recebemos o teu pedido com os dados do teu negócio.
            </DialogDescription>
            <Button size="xl" className="mt-6 w-full" onClick={() => setOpen(false)}>
              Fechar
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">Anuncia o teu negócio</DialogTitle>
              <DialogDescription className="text-base">
                Deixa os teus dados para apareceres no separador Parceiros.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={onSubmit} className="grid gap-4" noValidate>
              <div className="grid gap-1.5">
                <Label htmlFor="inq-name">O teu nome</Label>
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
                <Label htmlFor="inq-business">Nome do negócio</Label>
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
                <Label htmlFor="inq-category">Categoria</Label>
                <Select value={values.category} onValueChange={set("category")}>
                  <SelectTrigger id="inq-category" className="h-12 text-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INQUIRY_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c} className="py-3 text-base">
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inq-email">Email</Label>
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
                <Label htmlFor="inq-phone">Telefone (opcional)</Label>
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
                <Label htmlFor="inq-message">Mensagem (opcional)</Label>
                <Textarea
                  id="inq-message"
                  className="min-h-24 text-base"
                  maxLength={1000}
                  value={values.message}
                  onChange={(e) => set("message")(e.target.value)}
                />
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
                {mutation.isPending ? "A enviar..." : "Enviar pedido"}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
