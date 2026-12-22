import { api } from "../client.ts";
import type { ProviderProfile } from "./profiles";

export type AgentCard = ProviderProfile & { eligible: boolean };
export type Terms = { commission: number; responsibilities: string };
export type Agreement = Terms & {
  id: string;
  landlord_id: string;
  agent_id: string;
  landlord_name: string;
  agent_name: string;
  property_id: string;
  property_title: string;
  proposer_id: string;
  version: number;
  status: "pending" | "active" | "rejected" | "ended";
  history: (Terms & {
    actor: string;
    action: string;
    version: number;
    at: string;
  })[];
};
const base = "/api/v1/agreements";
export const listAgents = () => api.get<AgentCard[]>("/api/v1/profiles/agents");
export const listAgreements = () => api.get<Agreement[]>(base);
export const proposeAgreement = (
  input: Terms & { property_id: string; agent_id: string },
) => api.post<Agreement>(base, input);
export const decideAgreement = (
  id: string,
  version: number,
  action: "accept" | "reject" | "counter" | "end",
  terms?: Terms,
) =>
  api.post<Agreement>(base + "/" + encodeURIComponent(id) + "/decision", {
    version,
    action,
    terms,
  });
export const openAgentChat = (id: string) =>
  api.post<{ id: string }>(base + "/chat/" + encodeURIComponent(id), {});
