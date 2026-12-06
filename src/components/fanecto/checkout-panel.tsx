import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatNaira } from "@/lib/fanecto/format";
import { cn } from "@/lib/utils";
import { PaymentPendingNotice } from "./payment-pending";

/**
 * Checkout / fee-summary panel.
 *
 * This replaces the old `MockPay` component (D10): the fee breakdown, total
 * and disclaimer are preserved exactly, but submission is disabled with an
 * explicit pending message because no genuine payment integration exists yet.
 * Nothing here captures money, simulates a provider response or reports a
 * success that did not happen.
 */
export function CheckoutPanel({
  title,
  lines,
  total,
  disclaimer,
  cta = "Pay with Fanecto",
}: {
  title: string;
  lines: { label: string; value: number; muted?: boolean }[];
  total: number;
  disclaimer: string;
  cta?: string;
}) {
  return (
    <Card className="p-5">
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-4 space-y-2 text-sm">
        {lines.map((l) => (
          <li key={l.label} className="flex justify-between gap-4">
            <span className={cn(l.muted && "text-muted-foreground")}>{l.label}</span>
            <span className="tabular-nums">{formatNaira(l.value)}</span>
          </li>
        ))}
        <li className="flex justify-between border-t border-border pt-2 font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{formatNaira(total)}</span>
        </li>
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">{disclaimer}</p>
      <div className="mt-4 space-y-3">
        <PaymentPendingNotice />
        <Button className="w-full" disabled>
          {cta}
        </Button>
      </div>
      {/* The real submit handler arrives with the payment contract
          (docs/api-contracts/payments.md) — it is deliberately not stubbed. */}
    </Card>
  );
}
