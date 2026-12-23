import { Lock } from "lucide-react";
import { formatNaira } from "@/lib/fanecto/format";
import type { Inspection } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";

export function LockedChatBanner({
  role,
  hasQuote,
  className,
}: {
  role: "student" | "inspector" | "other";
  hasQuote: boolean;
  className?: string;
}) {
  let second = "Chat opens after payment.";
  if (role === "student") {
    second = hasQuote ? "Accept and pay to unlock chat." : "Waiting for the inspector's price.";
  } else if (role === "inspector") {
    second = "Chat opens when the student pays.";
  }
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-xl border border-border bg-secondary/50 px-3 py-2.5 text-sm",
        className,
      )}
    >
      <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <div>
        <p className="font-medium">Chat opens after payment.</p>
        <p className="text-muted-foreground">{second}</p>
      </div>
    </div>
  );
}

type FundsState = "not_paid" | "held" | "released" | "refund_pending" | "refunded";

function resolveFundsState(inspection: Inspection): FundsState {
  if (inspection.refundStatus === "refunded") return "refunded";
  if (
    inspection.refundStatus === "initiated" ||
    inspection.refundStatus === "processing" ||
    inspection.refundStatus === "eligible"
  ) {
    return "refund_pending";
  }
  if (
    ["cancelled", "access_declined", "declined", "no_show"].includes(inspection.status)
  ) {
    if (inspection.paidAt) return "refund_pending";
    return "not_paid";
  }
  if (
    ["completed", "report_ready", "settlement_pending", "settled"].includes(inspection.status)
  ) {
    if (inspection.payoutStatus === "paid" || inspection.status === "settled") return "released";
    if (inspection.paidAt) return "held";
  }
  if (inspection.paidAt) return "held";
  return "not_paid";
}

export function FundsStatusBanner({
  inspection,
  role,
  className,
}: {
  inspection: Inspection;
  role: "student" | "inspector" | "admin";
  className?: string;
}) {
  const state = resolveFundsState(inspection);
  const amount =
    typeof inspection.refundAmount === "number" && inspection.refundAmount > 0
      ? inspection.refundAmount
      : inspection.fee || 0;
  const inspectorShare = inspection.quotedAmounts?.inspector;

  let text = "";
  if (role === "admin") {
    if (state === "not_paid") text = "Not paid";
    else if (state === "held") text = `Held · ${formatNaira(amount)}`;
    else if (state === "released") text = `Released · ${formatNaira(amount)}`;
    else if (state === "refund_pending") text = `Refund pending · ${formatNaira(amount)}`;
    else text = `Refunded · ${formatNaira(amount)}`;
  } else if (role === "student") {
    if (state === "not_paid") text = "No payment yet.";
    else if (state === "held")
      text = `Your ${formatNaira(amount)} is held safely until the inspection is completed.`;
    else if (state === "released") text = "Inspection completed. Payment released.";
    else if (state === "refund_pending") text = `Refund of ${formatNaira(amount)} is on its way.`;
    else text = `${formatNaira(amount)} refunded in full.`;
  } else {
    if (state === "not_paid") text = "Waiting for payment.";
    else if (state === "held")
      text = inspectorShare == null
        ? `${formatNaira(amount)} is held. You get paid once the inspection is completed.`
        : `${formatNaira(amount)} is held. You receive ${formatNaira(inspectorShare)} after Fanecto’s 20% fee once the inspection is completed.`;
    else if (state === "released") text = inspectorShare == null ? "Payment released." : `Paid out: ${formatNaira(inspectorShare)}.`;
    else if (state === "refund_pending") text = "Cancelled. No payout for this job.";
    else text = "Cancelled. Refunded to student.";
  }

  const tone =
    state === "held"
      ? "bg-amber-50 text-amber-950 border-amber-200"
      : state === "released"
        ? "bg-emerald-50 text-emerald-900 border-emerald-200"
        : state === "refund_pending" || state === "refunded"
          ? "bg-secondary text-foreground border-border"
          : "bg-secondary/50 text-muted-foreground border-border";

  return (
    <div className={cn("rounded-xl border px-3 py-2.5 text-sm", tone, className)}>{text}</div>
  );
}
