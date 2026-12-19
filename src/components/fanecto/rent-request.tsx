import { useEffect, useState } from "react";
import { Send, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { createRentRequest } from "@/api/services/payments";
import { getProperty } from "@/api/services/properties";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatNaira as money, rentalFee } from "@/lib/fanecto/format";
import { rentDay, rentExpiry } from "@/lib/fanecto/rent-schedule";
import { useFanecto } from "@/lib/fanecto/store";
import type { PaymentRequest } from "@/lib/fanecto/types";

export function refreshRent(chat?: string, paid = false) {
  const s = useFanecto.getState();
  void s.loadRentRequests({ force: true });
  if (chat) void s.loadMessages(chat, { force: true });
  if (paid) {
    void s.loadNotifications({ force: true });
    void s.loadPayments({ force: true });
    void s.loadProperties({ force: true });
  }
}
export function Pair({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="min-w-0 text-right font-medium tabular-nums [overflow-wrap:anywhere]">
        {value}
      </span>
    </div>
  );
}
type Props = {
  propertyId: string;
  chatId: string;
  tenantId: string;
  tenant: string;
  renew?: PaymentRequest;
};
export function RequestRent(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button size="sm" className="shrink-0" onClick={() => setOpen(true)}>
        <ReceiptText />
        {props.renew ? "Request renewal" : "Request rent"}
      </Button>
      {open && <Form {...props} close={() => setOpen(false)} />}
    </Dialog>
  );
}
function Form({
  tenant,
  tenantId,
  propertyId,
  chatId,
  renew,
  close,
}: Props & { close: () => void }) {
  const [title, setTitle] = useState(renew?.propertyTitle);
  const [rent, setRent] = useState(String(renew?.annualRent ?? ""));
  const [deposit, setDeposit] = useState("");
  const [months, setMonths] = useState(renew?.months ?? 12);
  const today = rentDay();
  const [start, setStart] = useState(renew?.periodEnd ?? today);
  const [due, setDue] = useState(renew?.periodEnd ?? today);
  const [terms, setTerms] = useState(renew?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (renew) return;
    let active = true;
    void getProperty(propertyId)
      .then((p) => {
        if (!active) return;
        setTitle(p.title);
        setRent((v) => v || String(p.rent_amount));
        if (p.status !== "published" || p.available_units === 0)
          setError("No units are available on this listing.");
      })
      .catch(() => {
        if (active) setError("Could not load this home. Reopen to retry.");
      });
    return () => {
      active = false;
    };
  }, [propertyId, renew]);
  const amount = Number(rent) || 0;
  const fee = rentalFee(amount);
  return (
    <DialogContent className="max-h-[92dvh] overflow-y-auto p-4 sm:p-6">
      <DialogHeader>
        <DialogTitle>
          {renew ? "Renew tenancy" : "Request rent payment"}
        </DialogTitle>
        <DialogDescription className="break-words">
          {title || "Loading home…"} · {tenant}
        </DialogDescription>
      </DialogHeader>
      <form
        className="grid min-w-0 gap-4 text-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy || !title) return;
          setBusy(true);
          try {
            await createRentRequest({
              property_id: propertyId,
              to_user_id: tenantId,
              conversation_id: chatId,
              annual_rent: amount,
              months,
              period_start: start,
              due_date: due,
              deposit: Number(deposit),
              notes: terms.trim(),
              renewal_of: renew?.id,
            });
            refreshRent(chatId);
            toast.success("Agreement sent in chat");
            close();
          } catch (err) {
            toast.error(
              err instanceof Error ? err.message : "Could not send request",
            );
            setBusy(false);
          }
        }}
      >
        <label className="grid gap-1.5">
          Rent for the full term (₦)
          <Input
            inputMode="numeric"
            type="number"
            min="1"
            max="1000000000"
            step="1"
            required
            value={rent}
            onChange={(e) => setRent(e.target.value)}
          />
        </label>
        <fieldset>
          <legend className="mb-1.5">Duration</legend>
          <div className="grid grid-cols-3 gap-1.5">
            {[3, 6, 12].map((n) => (
              <Button
                type="button"
                size="sm"
                className="px-1"
                key={n}
                aria-pressed={months === n}
                variant={months === n ? "charcoal" : "outline"}
                onClick={() => setMonths(n)}
              >
                {n} months
              </Button>
            ))}
          </div>
        </fieldset>
        <label className="grid gap-1.5">
          Refundable caution deposit (₦)
          <Input
            inputMode="numeric"
            placeholder="0"
            type="number"
            min="0"
            max="1000000000"
            step="1"
            value={deposit}
            onChange={(e) => setDeposit(e.target.value)}
          />
        </label>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <label className="grid min-w-0 gap-1.5">
            Tenancy starts
            <Input
              type="date"
              className="min-w-0"
              min={today}
              max="9997-12-31"
              required
              readOnly={!!renew}
              value={start}
              onChange={(e) => {
                setStart(e.target.value);
                setDue(e.target.value);
              }}
            />
          </label>
          <label className="grid min-w-0 gap-1.5">
            Payment due
            <Input
              type="date"
              className="min-w-0"
              min={today}
              max={start}
              required
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </label>
        </div>
        {start && (
          <Pair label="Tenancy expires" value={rentExpiry(start, months)} />
        )}
        <label className="grid gap-1.5">
          Additional terms
          <Textarea
            maxLength={2500}
            rows={3}
            placeholder="House rules, key handover, deposit return terms…"
            required={Number(deposit) > 0}
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
          />
        </label>
        <div className="space-y-2 rounded-2xl bg-secondary/55 p-4">
          <Pair label="Tenant pays" value={money(amount + fee + Number(deposit))} />
          <Pair label="Fanecto fee (5% of rent)" value={money(fee)} />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
            <span>Net rent</span>
            <strong className="text-xl text-primary">
              {money(amount)}
            </strong>
          </div>
          <p className="text-xs text-muted-foreground">
            The tenant pays the fee. Refundable deposits are excluded from the fee and your earnings.
          </p>
        </div>
        {error && <p role="alert">{error}</p>}
        <Button disabled={busy || !title || !!error}>
          <Send />
          {busy ? "Sending…" : "Send payment request"}
        </Button>
      </form>
    </DialogContent>
  );
}
