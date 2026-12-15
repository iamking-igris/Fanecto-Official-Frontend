/**
 * Properties service — the ONLY module that talks to `/api/v1/properties/*`.
 *
 * Contract: `src/api/contracts.ts` (properties.* — list/get/create/update/
 * draft/publish/mine/toggleSave/unsave/saved are `agreed`; setStatus and
 * setAvailability are NOT — see notes there) and
 * `docs/integration/INTEGRATION_AUDIT.md`.
 *
 * Location columns (nullable until Fanecto-Backend PR #1 is deployed):
 *  - `city` is its own column. Older rows omit it; the mapper falls back to `state`.
 *  - `formatted_address` is Google's canonical string, separate from `address_line`.
 *  - `google_place_id` is the selected suggestion. Cleared when the pin is moved.
 *  - `latitude` / `longitude` are sent together or not at all.
 *  - `distance_km` is read-only and only set on a lat/lng/radius_km list.
 *
 * Still not persisted: `availableFrom`, `serviceCharge`, `totalUnits`,
 * `availableUnits`, `videoUrl`, `furnished`, `toilets`, `savedCount`,
 * `locationConfirmed`. The mapper fills neutral defaults and never invents them.
 * `inspected` / `lastInspectedAt` come from the backend's computed fields.
 */

import { api } from "../client.ts";
import type { Property, PropertyStatus, PropertyType } from "@/lib/fanecto/types";
import { propertyListGeoParams, propertyLocationPayload, readPropertyLocation } from "./property-location.ts";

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
  /** Absent on rows created before the location columns shipped. */
  city?: string | null;
  area: string;
  rent_amount: number;
  rent_frequency: string;
  /** Numbers from the API. Numeric strings are tolerated. Absent until the column ships. */
  latitude?: number | string | null;
  longitude?: number | string | null;
  formatted_address?: string | null;
  google_place_id?: string | null;
  /** Read-only. A number only when the list used lat + lng + radius_km. */
  distance_km?: number | null;
  /** CamelCase copies, tolerated if a gateway rewrites the payload. */
  formattedAddress?: string | null;
  googlePlaceId?: string | null;
  distanceKm?: number | null;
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
  city?: string;
  area: string;
  address_line?: string;
  formatted_address?: string;
  google_place_id?: string;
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
  /** Bounding box. All four or none. */
  min_lat?: number;
  max_lat?: number;
  min_lng?: number;
  max_lng?: number;
  /** Near search. All three or none. `distance_km` is set on the results. */
  lat?: number;
  lng?: number;
  radius_km?: number;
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
 * content). `city` prefers `dto.city` and falls back to `state` for older rows.
 */
export function toProperty(dto: PropertyDto): Property {
  const images = [...(dto.images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => img.url);
  const location = readPropertyLocation(dto);
  return {
    id: dto.id,
    title: dto.title,
    type: dto.property_type as PropertyType,
    bedrooms: dto.bedrooms ?? 0,
    bathrooms: dto.bathrooms ?? 0,
    toilets: 0, // no backend column; not displayed anywhere
    city: location.city,
    area: location.area,
    state: location.state,
    addressHint: location.addressHint,
    latitude: location.latitude,
    longitude: location.longitude,
    formattedAddress: location.formattedAddress,
    googlePlaceId: location.googlePlaceId,
    distanceKm: location.distanceKm,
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
  const location = propertyLocationPayload(draft);
  return {
    title: draft.title,
    description: draft.description,
    property_type: draft.type,
    state: draft.state,
    city: location.city,
    area: draft.area,
    address_line: location.address_line,
    formatted_address: location.formatted_address,
    google_place_id: location.google_place_id,
    latitude: location.latitude,
    longitude: location.longitude,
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
      ...propertyListGeoParams(options),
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
