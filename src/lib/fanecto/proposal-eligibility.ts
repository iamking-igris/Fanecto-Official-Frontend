import type { ProposalOptions } from "../../api/services/agreements.ts";

export function parseAgreementCommission(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const amount = Number(trimmed);
  if (!Number.isInteger(amount) || amount < 0 || amount > 99) return null;
  return amount;
}

export function selectedProposalProperty(options: ProposalOptions | null, propertyId: string) {
  if (!options || !propertyId) return null;
  return (
    options.properties.find((row) => row.id === propertyId) ??
    (options.property?.id === propertyId ? options.property : null)
  );
}

export function selectedProposalAgent(options: ProposalOptions | null, agentId: string) {
  if (!options || !agentId) return null;
  return (
    options.agents.find((row) => row.id === agentId) ??
    (options.agent?.id === agentId ? options.agent : null)
  );
}

export function selectedProposalLandlord(options: ProposalOptions | null, landlordId: string) {
  if (!options || !landlordId) return null;
  return (
    options.landlords?.find((row) => row.id === landlordId) ??
    (options.landlord?.id === landlordId ? options.landlord : null)
  );
}

export function proposalBlockReason(input: {
  propertyId: string;
  agentId: string;
  landlordId?: string;
  role?: string | null;
  commission: string;
  responsibilities: string;
  options: ProposalOptions | null;
}): string | null {
  const { propertyId, agentId, landlordId, role, commission, responsibilities, options } = input;
  if (!options) return "Proposal options are still loading.";
  if (!propertyId) return "Choose a listing to continue.";
  if (role === "agent") {
    if (!landlordId) return "Choose a landlord to continue.";
  } else if (!agentId) {
    return "Choose an agent to continue.";
  }

  const property = selectedProposalProperty(options, propertyId);
  const agent = selectedProposalAgent(options, agentId);
  const landlord = landlordId ? selectedProposalLandlord(options, landlordId) : null;
  if (role === "agent" && landlord && "eligible" in landlord && landlord.eligible === false) {
    return "This landlord does not have a listing you can propose on.";
  }

  if (property && "can_propose_agreement" in property && property.can_propose_agreement === false) {
    if (options.agreement && options.property_id === propertyId) {
      return `This listing already has an ${options.agreement.status} agreement.`;
    }
    return "This listing cannot take a new management proposal.";
  }
  if (agent && agent.eligible === false) {
    return "This agent still needs verification before managing listings.";
  }

  const pairResolved =
    options.property_id === propertyId &&
    (role === "agent"
      ? !options.landlord_id || options.landlord_id === landlordId
      : options.agent_id === agentId);
  if (pairResolved && options.can_propose === false) {
    if (options.agreement) {
      return `This listing already has an ${options.agreement.status} agreement.`;
    }
    return "This listing and agent cannot be proposed together.";
  }

  if (parseAgreementCommission(commission) == null) {
    return "Enter a whole-number commission from 0 to 99.";
  }
  if (!responsibilities.trim()) {
    return "Describe the agent's responsibilities.";
  }
  return null;
}

export function canSubmitProposal(input: {
  propertyId: string;
  agentId: string;
  landlordId?: string;
  role?: string | null;
  commission: string;
  responsibilities: string;
  options: ProposalOptions | null;
}): boolean {
  return proposalBlockReason(input) == null;
}
