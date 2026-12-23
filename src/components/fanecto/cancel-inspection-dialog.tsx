import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime, formatNaira } from "@/lib/fanecto/format";
import {
  inspectionCancelReason,
  inspectionCancelRefundCopy,
  inspectionCanCancel,
  inspectionShowsRefundStatus,
  refundStatusLabel,
} from "@/lib/fanecto/inspection-cancel";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { Inspection } from "@/lib/fanecto/types";

export function InspectionRefundNotice({ inspection }: { inspection: Inspection }) {
  const refunds = useFanecto((s) =>
    s.inspectionRefunds.filter((r) => r.inspectionId === inspection.id),
  );
  const refund = refunds[0];
  const payment = useFanecto((s) =>
    s.payments.find(
      (p) =>
        p.kind === "inspection" &&
        p.inspectionId === inspection.id &&
        (p.status === "captured" || p.status === "settled" || p.status === "refunded"),
    ),
  );
  const paymentAmount = payment && payment.kind === "inspection" ? payment.amount : 0;
  const reason =
    inspection.status === "access_declined"
      ? "Access was refused."
      : inspection.status === "declined"
        ? "The inspector declined this appointment."
        : inspection.status === "no_show"
          ? "Marked as not completed."
          : "This inspection was cancelled.";
  const refundStatus = refund?.status ?? inspection.refundStatus;
  const refundAmount =
    refund?.amount ??
    (typeof inspection.refundAmount === "number" ? inspection.refundAmount : 0);
  const showRefund =
    Boolean(refund) ||
    inspectionShowsRefundStatus(inspection) ||
    (refundAmount > 0 && Boolean(refundStatus && refundStatus !== "not_applicable"));

  if (!showRefund && !payment && !inspection.paidAt) {
    return (
      <div className="rounded-xl border border-border bg-card p-4 text-sm">
        <p className="font-medium">{reason}</p>
        <p className="mt-1 text-muted-foreground">No payment was taken, so there&apos;s nothing to refund.</p>
      </div>
    );
  }

  const steps = ["initiated", "processing", "refunded"] as const;
  const idx =
    refundStatus === "failed"
      ? -1
      : steps.indexOf((refundStatus as (typeof steps)[number]) ?? "initiated");

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">{reason}</p>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold capitalize">
          {refundStatusLabel(refundStatus)}
        </span>
      </div>
      {showRefund || refundAmount > 0 ? (
        <>
          <p className="text-sm tabular-nums">
            Amount: {formatNaira(refundAmount || paymentAmount || inspection.fee)}
            {refund ? ` · Ref ${refund.id}` : ""}
          </p>
          <p className="text-xs text-muted-foreground">
            Refunds are created and processed by the backend and its payment provider.
          </p>
          {refundStatus === "failed" ? (
            <p className="text-sm text-destructive">Refund needs attention.</p>
          ) : refundStatus && refundStatus !== "not_applicable" ? (
            <ol className="flex flex-wrap gap-2 text-[11px]">
              {steps.map((s, i) => (
                <li
                  key={s}
                  className={
                    i <= idx
                      ? "rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary"
                      : "rounded-full bg-secondary px-2 py-0.5 text-muted-foreground"
                  }
                >
                  {s === "initiated" ? "Started" : s === "processing" ? "Processing" : "Refunded"}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">
              Cancelling stopped this inspection. There is no automatic refund for this stage.
            </p>
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          Cancelling stopped this inspection. There is no automatic refund for this stage.
        </p>
      )}
    </div>
  );
}

export function CancelInspectionButton({
  inspectionId,
  size = "sm",
}: {
  inspectionId: string;
  size?: "sm" | "default";
}) {
  const user = useCurrentFanectoUser();
  const cancelInspection = useFanecto((s) => s.cancelInspection);
  const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId));
  const payments = useFanecto((s) => s.payments);
  const properties = useFanecto((s) => s.properties);
  const users = useFanecto((s) => s.users);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!inspection || !inspectionCanCancel(inspection)) return null;

  const prop = properties.find((p) => p.id === inspection.propertyId);
  const inspector = users.find((u) => u.id === inspection.inspectorId);
  const captured = payments.find(
    (p) =>
      p.kind === "inspection" &&
      p.inspectionId === inspectionId &&
      (p.status === "captured" || p.status === "settled"),
  );
  const capturedAmount = captured && captured.kind === "inspection" ? captured.amount : 0;
  const copy = inspectionCancelRefundCopy(inspection, user?.role ?? "student", capturedAmount);

  return (
    <>
      <Button size={size} variant="outline" onClick={() => setOpen(true)}>
        Cancel inspection
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Cancel this inspection?</DialogTitle>
            <DialogDescription>
              {prop?.title ?? inspection.propertySummary?.title ?? "Property"} ·{" "}
              {inspection.inspectorName ?? inspector?.displayName ?? "Inspector"}
              {inspection.scheduledAt ? ` · ${formatDateTime(inspection.scheduledAt)}` : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <p className="capitalize text-muted-foreground">
              Status: {inspection.status.replace(/_/g, " ")}
            </p>
            {copy.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>
              Go back
            </Button>
            <Button
              variant="destructive"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const r = await cancelInspection(
                  inspectionId,
                  inspectionCancelReason(user?.role ?? "student"),
                );
                setBusy(false);
                if (!r.ok) toast.error(r.error ?? "Could not cancel.");
                else {
                  toast.success(
                    inspection.fullRefundIfCancelled
                      ? "Inspection cancelled. A full refund has been recorded."
                      : "Inspection cancelled.",
                  );
                  setOpen(false);
                }
              }}
            >
              {busy ? "Cancelling…" : "Confirm cancel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
