/** Platform fee is deducted from the inspector payout. Existing quotes always use their recorded amounts. */
import { INSPECTION_PLATFORM_RATE } from "./constants.ts";

export type TransportSplitPolicy = "include_in_split" | "pass_through_inspector";

/** Provisional until Fanecto locks the rule. Default: transport included in split basis. */
export const TRANSPORT_SPLIT_POLICY: TransportSplitPolicy = "include_in_split";

export interface InspectionLineItems {
  inspectionFee: number;
  transportFee?: number;
  otherFee?: number;
  otherLabel?: string;
}

export interface InspectionFeeBreakdown {
  inspectionFee: number;
  transportFee: number;
  otherFee: number;
  otherLabel?: string;
  /** Quoted items the student pays — no extra platform surcharge */
  totalPayable: number;
  /** Basis used for the platform fee (depends on TRANSPORT_SPLIT_POLICY) */
  splitBasis: number;
  fanectoShare: number;
  inspectorShare: number;
  /** True when transport policy is still provisional */
  transportPolicyProvisional: true;
  transportPolicy: TransportSplitPolicy;
}

function intNaira(n: number) {
  return Math.max(0, Math.round(n));
}

/** Sum of quoted line items before any platform split. */
export function quotedItemsTotal(lines: {
  inspectionFee: number;
  transportFee?: number;
  otherFee?: number;
}): number {
  return intNaira(lines.inspectionFee) + intNaira(lines.transportFee ?? 0) + intNaira(lines.otherFee ?? 0);
}

/**
 * Legacy quotes recorded a student surcharge: total payable exceeded the quoted items.
 * New quotes keep the student total equal to the quoted items and deduct the fee from the inspector.
 */
export function platformFeeAddedToStudentBill(quote: {
  totalPayable: number;
  inspectionFee: number;
  transportFee: number;
  otherFee: number;
}): boolean {
  return quote.totalPayable > quotedItemsTotal(quote);
}

/**
 * Compute totals and fee split for an inspection quote / payment.
 * Student pays the quoted items. Fanecto’s 20% is deducted from the inspector payout.
 * Never applies the 5% rental fee or ₦3,000 roommate fee.
 */
export function computeInspectionFees(lines: InspectionLineItems): InspectionFeeBreakdown {
  const inspectionFee = intNaira(lines.inspectionFee);
  const transportFee = intNaira(lines.transportFee ?? 0);
  const otherFee = intNaira(lines.otherFee ?? 0);
  const quotedTotal = inspectionFee + transportFee + otherFee;
  const splitBasis = TRANSPORT_SPLIT_POLICY === "include_in_split"
    ? quotedTotal : inspectionFee + otherFee;
  const fanectoShare = intNaira(splitBasis * INSPECTION_PLATFORM_RATE);
  const inspectorShare = quotedTotal - fanectoShare;
  const totalPayable = quotedTotal;

  return {
    inspectionFee,
    transportFee,
    otherFee,
    otherLabel: lines.otherLabel,
    totalPayable,
    splitBasis,
    fanectoShare,
    inspectorShare,
    transportPolicyProvisional: true,
    transportPolicy: TRANSPORT_SPLIT_POLICY,
  };
}

/** Backward-compatible wrapper used across existing UI. */
export function inspectionSplit(fee: number) {
  const b = computeInspectionFees({ inspectionFee: fee });
  return { fanecto: b.fanectoShare, inspector: b.inspectorShare };
}
