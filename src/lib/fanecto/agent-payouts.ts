export const AGENT_PAYOUT_STATUSES = [
  "awaiting_approval",
  "approved",
  "processing",
  "failed",
  "reversed",
  "paid",
] as const;

export type AgentPayoutStatus = (typeof AGENT_PAYOUT_STATUSES)[number];

export interface AgentPendingPayout {
  amount: number;
  status: AgentPayoutStatus | string;
  reference: string;
  payment_id: string;
  rental_id: string;
  property_id: string;
  property_title: string;
  created_at: string;
}

export interface AgentCommissionLedgerRow {
  rental_id: string;
  payment_id: string;
  property_id: string;
  property_title: string;
  rent_amount: number;
  agent_commission: number;
  status: AgentPayoutStatus | string;
  created_at: string;
}

export interface AgentPayoutLedger {
  pending_payouts: AgentPendingPayout[];
  commission_ledger: AgentCommissionLedgerRow[];
  total_commission_earned: number;
  pending_payout_total: number;
  paid_out_total: number;
}

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asStatus(value: unknown): string {
  return typeof value === "string" && value ? value : "awaiting_approval";
}

function mapPending(raw: unknown): AgentPendingPayout | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  return {
    amount: asNumber(row.amount),
    status: asStatus(row.status),
    reference: asString(row.reference),
    payment_id: asString(row.payment_id),
    rental_id: asString(row.rental_id),
    property_id: asString(row.property_id),
    property_title: asString(row.property_title) || "Managed listing",
    created_at: asString(row.created_at),
  };
}

function mapLedger(raw: unknown): AgentCommissionLedgerRow | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  return {
    rental_id: asString(row.rental_id),
    payment_id: asString(row.payment_id),
    property_id: asString(row.property_id),
    property_title: asString(row.property_title) || "Managed listing",
    rent_amount: asNumber(row.rent_amount),
    agent_commission: asNumber(row.agent_commission),
    status: asStatus(row.status),
    created_at: asString(row.created_at),
  };
}

export function mapAgentPayoutLedger(raw: unknown): AgentPayoutLedger {
  const dto = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const pending = Array.isArray(dto.pending_payouts)
    ? dto.pending_payouts.map(mapPending).filter((row): row is AgentPendingPayout => row !== null)
    : [];
  const ledger = Array.isArray(dto.commission_ledger)
    ? dto.commission_ledger.map(mapLedger).filter((row): row is AgentCommissionLedgerRow => row !== null)
    : [];
  return {
    pending_payouts: pending,
    commission_ledger: ledger,
    total_commission_earned: asNumber(dto.total_commission_earned),
    pending_payout_total: asNumber(dto.pending_payout_total),
    paid_out_total: asNumber(dto.paid_out_total),
  };
}

export function payoutStatusLabel(status: string): string {
  return status.replace(/_/g, " ");
}
