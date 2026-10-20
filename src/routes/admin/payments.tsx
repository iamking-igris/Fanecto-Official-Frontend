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
        description="Mock captures only. Settlement pending means funds are staged — 20/80 on inspections, 5% on rent — not legal escrow."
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
                  ? `${formatNaira(p.grossRent)} + fee ${formatNaira(p.fanectoFee)}`
                  : formatNaira(p.amount)}
                {p.status === "refunded" ? " · refunded" : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PaymentPill status={p.status} />
              {p.status === "settlement_pending" ? (
                <Button size="sm" variant="outline" onClick={() => settlePayment(p.id)}>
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
            Simulation: real refunds need a payment provider. Advance statuses for demo only.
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
                      onClick={() => {
                        const res = advanceRefund(r.id, "processing");
                        if (!res.ok) toast.error(res.error);
                        else toast.message("Refund processing (demo)");
                      }}
                    >
                      Mark processing (demo)
                    </Button>
                  ) : null}
                  {r.status === "processing" ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const res = advanceRefund(r.id, "refunded");
                          if (!res.ok) toast.error(res.error);
                          else toast.success("Refunded (demo)");
                        }}
                      >
                        Mark refunded (demo)
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const res = advanceRefund(r.id, "failed");
                          if (!res.ok) toast.error(res.error);
                          else toast.message("Marked failed");
                        }}
                      >
                        Mark failed (demo)
                      </Button>
                    </>
                  ) : null}
                  {r.status === "failed" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const res = advanceRefund(r.id, "processing");
                        if (!res.ok) toast.error(res.error);
                        else toast.message("Retry processing (demo)");
                      }}
                    >
                      Retry (demo)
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
                        onClick={() => {
                          const res = advancePayout(po.id, "paid");
                          if (!res.ok) toast.error(res.error);
                          else toast.success("Marked paid (demo)");
                        }}
                      >
                        Mark paid (demo)
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const res = advancePayout(po.id, "failed");
                          if (!res.ok) toast.error(res.error);
                          else toast.message("Marked failed");
                        }}
                      >
                        Mark failed (demo)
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
            <h2 className="font-display text-lg font-medium">Missed appointment (simulation)</h2>
            <p className="text-sm text-muted-foreground">
              Policy unresolved — this is a manual admin simulation only.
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
                  onClick={() => {
                    const res = markInspectionNotCompleted(i.id);
                    if (!res.ok) toast.error(res.error);
                    else toast.message("Marked not completed + refund started (demo)");
                  }}
                >
                  Mark as not completed (simulation)
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
