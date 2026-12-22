import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/fanecto/page-header";
import { PaymentPill } from "@/components/fanecto/status-pill";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/fanecto/format";
import { useFanecto } from "@/lib/fanecto/store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/payments")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  const payments = useFanecto((s) => s.payments);
  const refunds = useFanecto((s) => s.inspectionRefunds);
  const settlePayment = useFanecto((s) => s.settlePayment);
  const advanceRefund = useFanecto((s) => s.advanceRefund);
  const payouts = useFanecto((s) => s.payouts);
  const advancePayout = useFanecto((s) => s.advancePayout);
  const markInspectionNotCompleted = useFanecto((s) => s.markInspectionNotCompleted);
  const inspections = useFanecto((s) => s.inspections);

  const missedCandidates = inspections.filter(
    (i) =>
      ["confirmed", "scheduled", "awaiting_property_authorization"].includes(i.status) &&
      i.scheduledAt &&
      new Date(i.scheduledAt).getTime() < Date.now(),
  );

  return (
    <div className="space-y-8">
      <PageHeader
        invert
        kicker="Money"
        title="Payments"
        description="Settlement pending means funds are staged — 20% deducted from inspection payouts and 5% added to rent — not legal escrow."
      />
      <ul className="space-y-2">
        {payments.map((p) => (
          <li
            key={p.id}
            className="surface-ops flex flex-wrap items-center justify-between gap-3 p-4 text-sm"
          >
            <div className="min-w-0">
              <p className="font-medium capitalize">
                {p.kind} · {p.reference}
              </p>
              <p className="text-xs text-ops-foreground/50">
                {p.kind === "rental"
                  ? `${formatNaira(p.grossRent)} total · fee ${formatNaira(p.fanectoFee)}`
                  : formatNaira(p.amount)}
                {p.status === "refunded" ? " · refunded" : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PaymentPill status={p.status} />
              {p.status === "settlement_pending" ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const res = await settlePayment(p.id);
                    if (!res.ok) toast.error(res.error);
                    else toast.success("Marked settled");
                  }}
                >
                  Mark settled
                </Button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <section className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-medium">Refunds</h2>
          <p className="text-sm text-muted-foreground">
            Refund status is managed by the backend and payment provider. Manual advancement is not
            supported yet.
          </p>
        </div>
        {refunds.length === 0 ? (
          <p className="text-sm text-muted-foreground">No refund records yet.</p>
        ) : (
          <ul className="space-y-2">
            {refunds.map((r) => (
              <li
                key={r.id}
                className="surface-ops flex flex-wrap items-center justify-between gap-3 p-4 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {formatNaira(r.amount)} · {r.status.replace(/_/g, " ")}
                  </p>
                  <p className="text-xs text-ops-foreground/50">
                    {r.id} · {r.reason} · inspection {r.inspectionId}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {r.status === "initiated" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        const res = await advanceRefund(r.id, "processing");
                        if (!res.ok) toast.error(res.error);
                        else toast.message("Refund processing");
                      }}
                    >
                      Mark processing
                    </Button>
                  ) : null}
                  {r.status === "processing" ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const res = await advanceRefund(r.id, "refunded");
                          if (!res.ok) toast.error(res.error);
                          else toast.success("Refunded");
                        }}
                      >
                        Mark refunded
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={async () => {
                          const res = await advanceRefund(r.id, "failed");
                          if (!res.ok) toast.error(res.error);
                          else toast.message("Marked failed");
                        }}
                      >
                        Mark failed
                      </Button>
                    </>
                  ) : null}
                  {r.status === "failed" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        const res = await advanceRefund(r.id, "processing");
                        if (!res.ok) toast.error(res.error);
                        else toast.message("Retry processing");
                      }}
                    >
                      Retry
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-medium">Payouts</h2>
          <p className="text-sm text-muted-foreground">
            Simulation: real payouts need a banking provider.
          </p>
        </div>
        {payouts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No payout records yet.</p>
        ) : (
          <ul className="space-y-2">
            {payouts.map((po) => (
              <li
                key={po.id}
                className="surface-ops flex flex-wrap items-center justify-between gap-3 p-4 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {formatNaira(po.amount)} · {po.status}
                  </p>
                  <p className="text-xs text-ops-foreground/50">
                    {po.id} · inspection {po.inspectionId}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {po.status === "processing" ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const res = await advancePayout(po.id, "paid");
                          if (!res.ok) toast.error(res.error);
                          else toast.success("Marked paid");
                        }}
                      >
                        Mark paid
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={async () => {
                          const res = await advancePayout(po.id, "failed");
                          if (!res.ok) toast.error(res.error);
                          else toast.message("Marked failed");
                        }}
                      >
                        Mark failed
                      </Button>
                    </>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {missedCandidates.length > 0 ? (
        <section className="space-y-3">
          <div>
            <h2 className="font-display text-lg font-medium">Missed appointment</h2>
            <p className="text-sm text-muted-foreground">
              Marking an inspection as not completed is not supported by the backend yet — no
              changes are made.
            </p>
          </div>
          <ul className="space-y-2">
            {missedCandidates.map((i) => (
              <li
                key={i.id}
                className="surface-ops flex flex-wrap items-center justify-between gap-3 p-4 text-sm"
              >
                <span>{i.id}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const res = await markInspectionNotCompleted(i.id);
                    if (!res.ok) toast.error(res.error);
                    else toast.message("Marked not completed");
                  }}
                >
                  Mark as not completed
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
