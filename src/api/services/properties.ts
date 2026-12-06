/**
 * Properties service — the ONLY module that talks to `/api/v1/properties/*`.
 *
 * Contract: `src/api/contracts.ts` (properties.* — list/get/create/update/
 * draft/publish/mine/toggleSave/unsave/saved are `agreed`; setStatus and
 * setAvailability are NOT — see notes there) and
 * `docs/integration/INTEGRATION_AUDIT.md`.
 *
 * Mapping notes (backend has no columns for these frontend-only fields):
 *  - `city` is rendered from `state` — the backend stores state + area only.
 *  - `availableFrom`, `serviceCharge`, `totalUnits`, `availableUnits`,
 *    `videoUrl`, `furnished`, `toilets`, `savedCount` are NOT persisted
 *    server-side; the mapper fills neutral defaults and never invents values.
 *  - `inspected` / `lastInspectedAt` come from the backend's computed fields
 *    (an inspection with a ready report).
 */

import { api } from "../client.ts";
import type { Property, PropertyStatus, PropertyType } from "@/lib/fanecto/types";

// --- Backend DTOs (verified against app/api/v1/endpoints/properties.py) ----

export interface PropertyImageDto {
  id: string;
  url: string;
  is_cover: boolean;
  sort_order: number;
}

export interface PropertyDto {
  id: string;
  owner_user_id: string;
  agent_user_id: string | null;
  title: string;
  property_type: string;
  status: string;
  state: string;
  area: string;
  rent_amount: number;
  rent_frequency: string;
  latitude: number | null;
  longitude: number | null;
  verification_status: string;
  description: string | null;
  address_line: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  amenities: string[] | null;
  images: PropertyImageDto[];
  inspected: boolean;
  last_inspected_at: string | null;
  created_at: string;
  published_at: string | null;
}

export interface PropertyCreateInput {
  title: string;
  description?: string;
  property_type: string;
  state: string;
  area: string;
  address_line?: string;
  latitude?: number;
  longitude?: number;
  rent_amount: number;
  rent_frequency?: string;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
}

export type PropertyUpdateInput = Partial<PropertyCreateInput>;

export interface PropertyListOptions {
  state?: string;
  area?: string;
  /** Backend default is "published"; pass "draft" to see one's own drafts. */
  status?: string;
  limit?: number;
}

// --- Mapping ---------------------------------------------------------------

const PROPERTY_STATUSES: readonly string[] = [
  "draft",
  "pending",
  "published",
  "reserved",
  "rented",
  "unavailable",
  "archived",
];

/**
 * Backend `PropertyPublic` → frontend `Property`.
 * Fields the backend does not carry default to neutral values (never invented
 * content); `city` is rendered from `state` (no city column exists).
 */
export function toProperty(dto: PropertyDto): Property {
  const images = [...(dto.images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => img.url);
  return {
    id: dto.id,
    title: dto.title,
    type: dto.property_type as PropertyType,
    bedrooms: dto.bedrooms ?? 0,
    bathrooms: dto.bathrooms ?? 0,
    toilets: 0, // no backend column; not displayed anywhere
    city: dto.state, // no backend column — state is the region label
    area: dto.area,
    state: dto.state,
    addressHint: dto.address_line ?? "",
    latitude: dto.latitude ?? undefined,
    longitude: dto.longitude ?? undefined,
    annualRent: dto.rent_amount,
    availableFrom: "", // no backend column — detail page hides the line
    status: (PROPERTY_STATUSES.includes(dto.status) ? dto.status : "draft") as PropertyStatus,
    inspected: dto.inspected,
    lastInspectedAt: dto.last_inspected_at ?? undefined,
    landlordId: dto.owner_user_id,
    agentId: dto.agent_user_id ?? undefined,
    description: dto.description ?? "",
    amenities: dto.amenities ?? [],
    images,
    furnished: "unfurnished", // no backend column; not displayed anywhere
    createdAt: dto.created_at,
    savedCount: 0, // no count exposed by the backend; not displayed
  };
}

/** Frontend draft/Property → backend create payload. */
export function toCreateInput(
  draft: Omit<Property, "id" | "createdAt" | "savedCount" | "status" | "inspected"> &
    Partial<Pick<Property, "status">>,
): PropertyCreateInput {
  return {
    title: draft.title,
    description: draft.description,
    property_type: draft.type,
    state: draft.state,
    area: draft.area,
    address_line: draft.addressHint || undefined,
    latitude: draft.latitude,
    longitude: draft.longitude,
    rent_amount: draft.annualRent,
    bedrooms: draft.bedrooms,
    bathrooms: draft.bathrooms,
    amenities: draft.amenities,
  };
}

// --- Operations ------------------------------------------------------------

/** GET /api/v1/properties — public list (auth header attached only if signed in). */
export function listProperties(options: PropertyListOptions = {}): Promise<PropertyDto[]> {
  return api.get<PropertyDto[]>("/api/v1/properties", {
    query: {
      state: options.state,
      area: options.area,
      status: options.status,
      limit: options.limit,
    },
  });
}

/** GET /api/v1/properties?mine=true — listings the caller owns or agents for. */
export function listMyProperties(): Promise<PropertyDto[]> {
  return api.get<PropertyDto[]>("/api/v1/properties", { query: { mine: true } });
}

/** GET /api/v1/properties/saved — the caller's saved listings (auth). */
export function listSavedProperties(): Promise<PropertyDto[]> {
  return api.get<PropertyDto[]>("/api/v1/properties/saved");
}

/** GET /api/v1/properties/{id} — single listing. */
export function getProperty(id: string): Promise<PropertyDto> {
  return api.get<PropertyDto>(`/api/v1/properties/${encodeURIComponent(id)}`);
}

/** POST /api/v1/properties — creates a row with status "draft". */
export function createProperty(input: PropertyCreateInput): Promise<PropertyDto> {
  return api.post<PropertyDto>("/api/v1/properties", input);
}

/** PATCH /api/v1/properties/{id} — content fields only (never status). */
export function updateProperty(id: string, patch: PropertyUpdateInput): Promise<PropertyDto> {
  return api.patch<PropertyDto>(`/api/v1/properties/${encodeURIComponent(id)}`, patch);
}

/** POST /api/v1/properties/{id}/publish — draft → published. */
export function publishProperty(id: string): Promise<PropertyDto> {
  return api.post<PropertyDto>(`/api/v1/properties/${encodeURIComponent(id)}/publish`);
}

/** POST /api/v1/properties/{id}/save — idempotent save. */
export function saveProperty(id: string): Promise<{ saved: boolean }> {
  return api.post<{ saved: boolean }>(`/api/v1/properties/${encodeURIComponent(id)}/save`);
}

/** DELETE /api/v1/properties/{id}/save — remove from saved. */
export function unsaveProperty(id: string): Promise<{ saved: boolean }> {
  return api.delete<{ saved: boolean }>(`/api/v1/properties/${encodeURIComponent(id)}/save`);
}

/** POST /api/v1/properties/{id}/images — link an uploaded object_key. */
export function attachPropertyImage(
  propertyId: string,
  input: { object_key: string; is_cover?: boolean; sort_order?: number },
): Promise<PropertyImageDto> {
  return api.post<PropertyImageDto>(
    `/api/v1/properties/${encodeURIComponent(propertyId)}/images`,
    input,
  );
}

/** DELETE /api/v1/properties/{id}/images/{imageId} — unlink an image. */
export function detachPropertyImage(propertyId: string, imageId: string): Promise<{ ok: boolean }> {
  return api.delete<{ ok: boolean }>(
    `/api/v1/properties/${encodeURIComponent(propertyId)}/images/${encodeURIComponent(imageId)}`,
  );
}
