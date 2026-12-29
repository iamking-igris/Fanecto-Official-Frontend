import { compareTimestamps } from './safe-order.ts';
/**
 * Single source of truth for inspector earnings buckets.
 * Pure selectors — unit-tested; used by dashboard, earnings page, admin.
 */
import { platformFeeAddedToStudentBill } from "./inspection-finance.ts";
import type {
  Inspection,
  InspectionPayment,
  InspectionQuote,
  Payout,
  Payment,
} from "./types";

/** Minimal state shape for selectors (avoids circular store import). */
export type EarningsState = {
  inspections: Inspection[];
  payments: Payment[];
  inspectionQuotes: InspectionQuote[];
  payouts: Payout[];
  properties: { id: string; title: string }[];
};

export type EarningRecord = {
  inspectionId: string;
  test: boolean;
  propertyTitle: string;
  date: string;
  quoteId?: string;
  totalPayable: number;
  fanectoShare: number;
  inspectorShare: number;
  feeBasisNote: string;
  reportStatus: string;
  payoutStatus: string;
  payoutId?: string;
  reference: string;
  refunded: boolean;
  bucket: "pending" | "eligible" | "processing" | "paid" | "failed" | "excluded";
};

function isInspectionPayment(p: Payment): p is InspectionPayment {
  return p.kind === "inspection";
}

export function selectInspectorEarnings(state: EarningsState, inspectorId: string): EarningRecord[] {
  const mine = state.inspections.filter((i) => i.inspectorId === inspectorId);
  const rows: EarningRecord[] = [];

  for (const ins of mine) {
    const payment = state.payments.find(
      (p) =>
        isInspectionPayment(p) &&
        p.inspectionId === ins.id &&
        (p.status === "captured" ||
          p.status === "settled" ||
          p.status === "settlement_pending" ||
          p.status === "refunded" || p.status === "disputed"),
    ) as InspectionPayment | undefined;

    if (!payment) continue;

    const quote =
      (payment.quoteId
        ? state.inspectionQuotes.find((q) => q.id === payment.quoteId)
        : undefined) ??
      state.inspectionQuotes
        .filter((q) => q.inspectionId === ins.id && q.status === "paid")
        .sort((a, b) => (b.version ?? 1) - (a.version ?? 1))[0];

    const payout = state.payouts.find((p) => p.inspectionId === ins.id);
    const refunded =
      payment.status === "refunded" || payment.status === "disputed" ||
      ins.refundStatus === "refunded" ||
      ins.refundStatus === "initiated" ||
      ins.refundStatus === "processing";

    const excludedStatus = [
      "cancelled",
      "declined",
      "access_declined",
      "no_show",
    ].includes(ins.status);

    let bucket: EarningRecord["bucket"] = "excluded";
    if (excludedStatus || refunded) {
      bucket = "excluded";
    } else if (payout?.status === "paid" || ins.payoutStatus === "paid") {
      bucket = "paid";
    } else if (payout?.status === "failed" || ins.payoutStatus === "failed") {
      bucket = "failed";
    } else if (payout?.status === "processing" || ins.payoutStatus === "processing") {
      bucket = "processing";
    } else if (
      ins.reportStatus === "ready" ||
      ins.payoutStatus === "eligible" ||
      ["report_ready", "completed", "settlement_pending", "settled"].includes(ins.status)
    ) {
      bucket = "eligible";
    } else if (ins.payoutStatus === "pending" || payment.status === "captured") {
      bucket = "pending";
    }

    const prop = state.properties.find((p) => p.id === ins.propertyId);
    rows.push({
      inspectionId: ins.id,
      test: !!payment.test,
      propertyTitle: ins.propertySummary?.title ?? prop?.title ?? "Property",
      date: ins.completedAt ?? ins.paidAt ?? payment.createdAt,
      quoteId: quote?.id,
      totalPayable: payment.amount,
      fanectoShare: payment.fanectoShare,
      inspectorShare: payment.inspectorShare,
      feeBasisNote: quote && platformFeeAddedToStudentBill(quote)
        ? "The student paid the platform fee on top of your quote."
        : quote
          ? "Fanecto deducted 20% from the inspection fee. You receive 80%."
          : "Amounts reflect the original payment terms.",
      reportStatus: ins.reportStatus ?? "not_submitted",
      payoutStatus: payout?.status ?? ins.payoutStatus ?? "pending",
      payoutId: payout?.id,
      reference: payment.reference,
      refunded,
      bucket,
    });
  }

  return rows.sort((a, b) => compareTimestamps(a.date, b.date, 'desc'));
}

export function sumInspectorShare(
  rows: EarningRecord[],
  buckets: EarningRecord["bucket"][],
): number {
  return rows
    .filter((r) => buckets.includes(r.bucket))
    .reduce((a, r) => a + r.inspectorShare, 0);
}


