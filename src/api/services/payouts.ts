import { api } from "../client.ts";
import { mapAgentPayoutLedger, type AgentPayoutLedger } from "../../lib/fanecto/agent-payouts.ts";

export async function getMyPayouts(): Promise<AgentPayoutLedger & Record<string, unknown>> {
  const raw = await api.get<Record<string, unknown>>("/api/v1/payouts/me", { timeoutMs: 30_000 });
  return { ...raw, ...mapAgentPayoutLedger(raw) };
}
