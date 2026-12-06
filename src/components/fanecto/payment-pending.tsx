import { endpointStatus } from "@/api/contracts";

/**
 * Payment integration gate (D10).
 *
 * A payment only becomes submittable once the corresponding backend operation
 * is actually agreed AND implemented. Until then every checkout surface in the
 * app renders `PaymentPendingNotice` and disables its pay button — the app
 * never captures money, never fakes a success and never invents a provider.
 *
 * Flip a status in `src/api/contracts.ts` only when the real contract exists.
 */
export function isPaymentIntegrationReady(): boolean {
  return (
    endpointStatus("payments.rent.pay") === "agreed" &&
    endpointStatus("payments.request.pay") === "agreed"
  );
}

export function PaymentPendingNotice({ compact = false }: { compact?: boolean }) {
  return (
    <p
      className={`rounded-lg border border-dashed border-border bg-card/60 text-sm text-muted-foreground ${
        compact ? "px-3 py-2" : "px-4 py-3"
      }`}
      role="status"
    >
      <span className="font-medium text-foreground">Payment integration pending.</span>{" "}
      Checkout is disabled until a genuine payment provider is connected to the backend. No money
      can be moved from this screen.
    </p>
  );
}
