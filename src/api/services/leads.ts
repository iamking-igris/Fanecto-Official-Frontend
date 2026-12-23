import { api } from "../client.ts";
import type { PublicPerson } from "../../lib/fanecto/types.ts";
import { toPublicPerson } from "../../lib/fanecto/property-management.ts";

export interface LeadPropertySummary {
  id: string;
  title: string;
  status: string;
  property_type: string;
  state: string;
  city: string | null;
  area: string;
  rent_amount: number;
  rent_frequency: string;
  bedrooms: number | null;
  bathrooms: number | null;
  published_at: string | null;
}

export interface LandlordLeadCard extends PublicPerson {
  area: string | null;
  city: string | null;
  bio: string | null;
  unmanagedPropertyCount: number;
  openToManagement: boolean;
  properties: LeadPropertySummary[];
}

export interface LandlordLeadQuery {
  q?: string;
  city?: string;
  area?: string;
  limit?: number;
}

export interface LandlordPitchChat {
  id: string;
  conversation_id: string;
  landlord_id: string;
  context: "agreement";
}

function toLeadCard(raw: Record<string, unknown>): LandlordLeadCard | null {
  const person = toPublicPerson(raw);
  if (!person) return null;
  const properties = Array.isArray(raw.properties)
    ? raw.properties.filter((row): row is LeadPropertySummary => Boolean(row && typeof row === "object" && "id" in row))
    : [];
  return {
    ...person,
    area: typeof raw.area === "string" ? raw.area : null,
    city: typeof raw.city === "string" ? raw.city : null,
    bio: typeof raw.bio === "string" ? raw.bio : null,
    unmanagedPropertyCount:
      typeof raw.unmanaged_property_count === "number" ? raw.unmanaged_property_count : properties.length,
    openToManagement: raw.open_to_management !== false,
    properties,
  };
}

/** GET /api/v1/leads/landlords — landlords with unmanaged listings. */
export async function listLandlordLeads(query: LandlordLeadQuery = {}): Promise<LandlordLeadCard[]> {
  const rows = await api.get<Record<string, unknown>[]>("/api/v1/leads/landlords", {
    query: {
      q: query.q,
      city: query.city,
      area: query.area,
      limit: query.limit,
    },
  });
  return rows.map(toLeadCard).filter((row): row is LandlordLeadCard => row !== null);
}

/** GET /api/v1/leads/landlords/{landlord_id} — full unmanaged property list. */
export async function getLandlordLead(landlordId: string): Promise<LandlordLeadCard> {
  const row = await api.get<Record<string, unknown>>(
    `/api/v1/leads/landlords/${encodeURIComponent(landlordId)}`,
  );
  const card = toLeadCard(row);
  if (!card) throw new Error("Landlord lead is unavailable.");
  return card;
}

/** POST /api/v1/leads/landlords/{landlord_id}/chat — open the agreement pitch chat. */
export function openLandlordPitchChat(landlordId: string): Promise<LandlordPitchChat> {
  return api.post<LandlordPitchChat>(
    `/api/v1/leads/landlords/${encodeURIComponent(landlordId)}/chat`,
    {},
  );
}
