/** Student surcharge; existing quotes always use their recorded amounts. */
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
  /** Quoted items plus the student fee */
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

/**
 * Compute totals and fee split for an inspection quote / payment.
 * Never applies the 5% rental fee or ₦3,000 roommate fee.
 */
export function computeInspectionFees(lines: InspectionLineItems): InspectionFeeBreakdown {
  const inspectionFee = intNaira(lines.inspectionFee);
  const transportFee = intNaira(lines.transportFee ?? 0);
  const otherFee = intNaira(lines.otherFee ?? 0);
  const inspectorShare = inspectionFee + transportFee + otherFee;
  const splitBasis = TRANSPORT_SPLIT_POLICY === "include_in_split"
    ? inspectorShare : inspectionFee + otherFee;
  const fanectoShare = intNaira(splitBasis * INSPECTION_PLATFORM_RATE);
  const totalPayable = inspectorShare + fanectoShare;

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
