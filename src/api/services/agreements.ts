import { api } from "../client.ts";
import type { ProviderProfile } from "./profiles";
import type { PublicPerson } from "../../lib/fanecto/types.ts";
import { toPublicPerson } from "../../lib/fanecto/property-management.ts";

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
  can_end?: boolean;
  conversation_id?: string;
  landlord?: PublicPerson | null;
  agent?: PublicPerson | null;
  history: (Terms & {
    actor: string;
    action: string;
    version: number;
    at: string;
  })[];
};

export type AgreementDefaults = Terms;

export interface ProposalPropertyOption {
  id: string;
  title: string;
  status: string;
  area?: string | null;
  city?: string | null;
  state?: string | null;
  agent_user_id?: string | null;
  landlord_id?: string | null;
  agent_managed?: boolean;
  can_propose_agreement?: boolean;
  management?: {
    id: string;
    status: string;
    agent_id?: string;
    commission?: number;
  } | null;
}

export interface ProposalOptions {
  property_id: string | null;
  agent_id: string | null;
  landlord_id?: string | null;
  conversation_id: string | null;
  defaults: AgreementDefaults;
  property: {
    id: string;
    title: string;
    status: string;
    agent_managed: boolean;
    can_propose_agreement: boolean;
  } | null;
  agent: (PublicPerson & { eligible: boolean }) | null;
  agreement: {
    id: string;
    status: string;
    commission: number;
    agent_id: string;
  } | null;
  can_propose: boolean;
  properties: ProposalPropertyOption[];
  agents: (PublicPerson & { eligible: boolean })[];
  landlords?: (PublicPerson & { eligible?: boolean })[];
  landlord?: PublicPerson | null;
}

export interface ProposeAgreementInput {
  property_id: string;
  agent_id?: string;
  landlord_id?: string;
  commission?: number;
  responsibilities?: string;
  conversation_id?: string;
}

const base = "/api/v1/agreements";

function mapAgreement(raw: Agreement): Agreement {
  return {
    ...raw,
    landlord: toPublicPerson(raw.landlord) ?? raw.landlord ?? null,
    agent: toPublicPerson(raw.agent) ?? raw.agent ?? null,
  };
}

function mapProposalAgent(raw: unknown): (PublicPerson & { eligible: boolean }) | null {
  const person = toPublicPerson(raw);
  if (!person) return null;
  const eligible = Boolean(raw && typeof raw === "object" && (raw as { eligible?: boolean }).eligible);
  return { ...person, eligible };
}

export const listAgents = () => api.get<AgentCard[]>("/api/v1/profiles/agents");
export const listAgreements = async () => (await api.get<Agreement[]>(base)).map(mapAgreement);
export const getAgreement = async (id: string) =>
  mapAgreement(await api.get<Agreement>(base + "/" + encodeURIComponent(id)));
export const getAgreementDefaults = () => api.get<AgreementDefaults>(base + "/defaults");

function mapProposalLandlord(raw: unknown): (PublicPerson & { eligible?: boolean }) | null {
  const person = toPublicPerson(raw);
  if (!person) return null;
  const eligible =
    raw && typeof raw === "object" && "eligible" in raw
      ? Boolean((raw as { eligible?: boolean }).eligible)
      : undefined;
  return eligible === undefined ? person : { ...person, eligible };
}

export async function getProposalOptions(query: {
  property_id?: string;
  agent_id?: string;
  landlord_id?: string;
  conversation_id?: string;
} = {}): Promise<ProposalOptions> {
  const raw = await api.get<ProposalOptions>(base + "/proposal-options", { query });
  return {
    ...raw,
    agent: mapProposalAgent(raw.agent),
    agents: (raw.agents ?? []).map(mapProposalAgent).filter((row): row is PublicPerson & { eligible: boolean } => row !== null),
    landlord: toPublicPerson(raw.landlord) ?? raw.landlord ?? null,
    landlords: (raw.landlords ?? [])
      .map(mapProposalLandlord)
      .filter((row): row is PublicPerson & { eligible?: boolean } => row !== null),
  };
}

export const proposeAgreement = (input: ProposeAgreementInput) =>
  api.post<Agreement>(base, input).then(mapAgreement);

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
  }).then(mapAgreement);

/** Bidirectional: landlord → agent or agent → landlord. */
export const openAgentChat = (id: string) =>
  api.post<{ id: string }>(base + "/chat/" + encodeURIComponent(id), {});
export const openAgreementChat = openAgentChat;
