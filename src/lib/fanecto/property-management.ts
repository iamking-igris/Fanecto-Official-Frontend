import type {
  InquiryRecipient,
  ListingKind,
  Property,
  PropertyManagement,
  PublicPerson,
} from "./types.ts";

export const DEFAULT_AGREEMENT_COMMISSION = 10;
export const DEFAULT_AGREEMENT_RESPONSIBILITIES =
  "Manage tenant enquiries, viewings, and listing updates.";

export function toPublicPerson(raw: unknown): PublicPerson | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  if (typeof row.id !== "string" || !row.id) return null;
  return {
    id: row.id,
    role: typeof row.role === "string" ? row.role : "",
    displayName:
      typeof row.display_name === "string"
        ? row.display_name
        : typeof row.displayName === "string"
          ? row.displayName
          : "Member",
    avatarUrl:
      typeof row.avatar_url === "string"
        ? row.avatar_url
        : typeof row.avatarUrl === "string"
          ? row.avatarUrl
          : null,
    identityVerified: Boolean(row.identity_verified ?? row.identityVerified),
    fanectoVerified: Boolean(row.fanecto_verified ?? row.fanectoVerified),
  };
}

export function toPropertyManagement(raw: unknown): PropertyManagement | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  if (typeof row.id !== "string" || !row.id) return null;
  const commission =
    typeof row.commission === "number"
      ? row.commission
      : typeof row.commission === "string" && row.commission !== ""
        ? Number(row.commission)
        : undefined;
  return {
    id: row.id,
    status: typeof row.status === "string" ? row.status : "",
    commission: Number.isFinite(commission) ? commission : undefined,
    responsibilities: typeof row.responsibilities === "string" ? row.responsibilities : undefined,
    landlordId: typeof row.landlord_id === "string" ? row.landlord_id : undefined,
    agentId: typeof row.agent_id === "string" ? row.agent_id : undefined,
    propertyId: typeof row.property_id === "string" ? row.property_id : undefined,
    version: typeof row.version === "number" ? row.version : undefined,
    proposerId: typeof row.proposer_id === "string" ? row.proposer_id : undefined,
    landlord: toPublicPerson(row.landlord),
    agent: toPublicPerson(row.agent),
  };
}

export function readListingKind(value: unknown): ListingKind | undefined {
  return value === "owned" || value === "managed" || value === "listed" ? value : undefined;
}

export function readInquiryRecipient(value: unknown): InquiryRecipient | undefined {
  return value === "agent" || value === "landlord" ? value : undefined;
}

/** Agent inventory: self-posted listings and homes under an active agreement. */
export function isAgentInventoryListing(property: Property, agentId: string): boolean {
  if (!agentId) return false;
  if (property.listingKind === "owned" || property.listingKind === "managed") return true;
  if (property.agentId === agentId) return true;
  // Agent-posted rows are owned by the agent. Older payloads omit agent_user_id.
  if (property.landlordId === agentId) return true;
  if (property.management?.agentId === agentId && property.management.status === "active") return true;
  return false;
}

export function isCallerInventoryListing(property: Property, userId: string): boolean {
  if (!userId) return false;
  if (property.landlordId === userId || property.agentId === userId) return true;
  return isAgentInventoryListing(property, userId);
}

export function canEditListing(property: Property, userId: string): boolean {
  return isCallerInventoryListing(property, userId);
}

export function canDeleteListing(property: Property, userId: string, role?: string): boolean {
  return role === "admin" || property.landlordId === userId;
}

export function listingKindLabel(property: Property): "Managed" | "Your Listing" | null {
  if (property.listingKind === "managed" || (property.agentManaged && property.listingKind !== "owned")) {
    return "Managed";
  }
  if (property.listingKind === "owned") return "Your Listing";
  return null;
}

export function inquiryGoesToAgent(property: Pick<Property, "inquiryRecipient" | "agentManaged">): boolean {
  if (property.inquiryRecipient === "agent") return true;
  if (property.inquiryRecipient === "landlord") return false;
  return Boolean(property.agentManaged);
}

export function inquiryMessageLabel(
  property: Pick<Property, "inquiryRecipient" | "agentManaged">,
): "Message Agent" | "Message Landlord" {
  return inquiryGoesToAgent(property) ? "Message Agent" : "Message Landlord";
}

export function inquiryPeerNoun(property: Pick<Property, "inquiryRecipient" | "agentManaged">): "agent" | "landlord" {
  return inquiryGoesToAgent(property) ? "agent" : "landlord";
}

export function listingContact(property: Property): PublicPerson | null {
  if (inquiryGoesToAgent(property)) {
    return property.inquiryContact ?? property.managingAgent ?? property.landlord ?? null;
  }
  return property.inquiryContact ?? property.landlord ?? property.managingAgent ?? null;
}

export function canProposeOnListing(
  property: Property,
  userId?: string | null,
  role?: string | null,
): boolean {
  if (typeof property.canProposeAgreement === "boolean") return property.canProposeAgreement;
  if (!userId) return false;
  if (property.agentManaged) return false;
  const status = property.management?.status;
  if (status === "pending" || status === "active") return false;
  if (role === "agent") {
    if (property.landlordId === userId) return false;
    if (property.agentId && property.agentId !== userId) return false;
    return true;
  }
  if (property.landlordId !== userId) return false;
  if (property.agentId && property.agentId !== userId) return false;
  return true;
}

export function managedListingDeleteNote(
  property: Property,
  userId: string,
  role?: string | null,
): string | null {
  if (role !== "agent" || !userId) return null;
  if (canDeleteListing(property, userId, role)) return null;
  if (property.landlordId === userId) return null;
  return "Only the property owner can delete a managed listing.";
}
