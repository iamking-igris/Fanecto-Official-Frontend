/**
 * Properties service — the ONLY module that talks to `/api/v1/properties/*`.
 *
 * Contract: `src/api/contracts.ts` (properties.* — list/get/create/update/
 * draft/publish/mine/toggleSave/unsave/saved are `agreed`; setStatus is not
 * a PATCH field, and there is no separate setAvailability endpoint — unit
 * counts travel on create and PATCH. See notes there) and
 * `docs/integration/INTEGRATION_AUDIT.md`.
 *
 * Location columns (nullable until Fanecto-Backend PR #1 is deployed):
 *  - `city` is its own column. Older rows omit it; the mapper falls back to `state`.
 *  - `formatted_address` is Google's canonical string, separate from `address_line`.
 *  - `google_place_id` is the selected suggestion. Cleared when the pin is moved.
 *  - `latitude` / `longitude` are sent together or not at all.
 *  - `distance_km` is read-only and only set on a lat/lng/radius_km list.
 *
 * Listing detail columns (absent on rows created before they shipped):
 *  - `total_units` / `available_units` — room or unit counts.
 *  - `toilets`, `service_charge`, `available_from`, `furnished`, `video_url`.
 *
 * Still not persisted: `savedCount`, `locationConfirmed`. The mapper fills
 * neutral defaults for required frontend fields and never invents unit counts.
 * `inspected` / `lastInspectedAt` come from the backend's computed fields.
 */

import { api } from "../client.ts";
import { isApiError } from "../errors.ts";
import type { Property, PropertyPhoto, PropertyStatus, PropertyType } from "../../lib/fanecto/types.ts";
import {
  readInquiryRecipient,
  readListingKind,
  toPropertyManagement,
  toPublicPerson,
} from "../../lib/fanecto/property-management.ts";
import { propertyListGeoParams, propertyLocationPayload, readPropertyLocation } from "./property-location.ts";

// --- Backend DTOs (verified against app/api/v1/endpoints/properties.py) ----

export interface PropertyImageDto {
  id: string;
  url: string;
  is_cover: boolean;
  sort_order: number;
  /** Optional ~480px WebP. Null or absent until resized variants ship. */
  thumb_url?: string | null;
  /** Optional ~1280px WebP. Null or absent until resized variants ship. */
  medium_url?: string | null;
  thumbUrl?: string | null;
  mediumUrl?: string | null;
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
  /** Absent until the column ships. Numbers or numeric strings are tolerated. */
  toilets?: number | string | null;
  total_units?: number | string | null;
  available_units?: number | string | null;
  service_charge?: number | string | null;
  available_from?: string | null;
  furnished?: string | null;
  video_url?: string | null;
  /** CamelCase copies, tolerated if a gateway rewrites the payload. */
  totalUnits?: number | string | null;
  availableUnits?: number | string | null;
  serviceCharge?: number | string | null;
  availableFrom?: string | null;
  videoUrl?: string | null;
  amenities: string[] | null;
  images: PropertyImageDto[];
  inspected: boolean;
  last_inspected_at: string | null;
  created_at: string;
  published_at: string | null;
  /** Set only while status is rented. Cleared when the listing is relisted. */
  rented_by_user_id?: string | null;
  rented_at?: string | null;
  /** Null on every listing this schema returns. Delete is the only call that sets it. */
  deleted_at?: string | null;
  agent_managed?: boolean;
  owner_authority_approved?: boolean | null;
  managing_agent?: unknown;
  inquiry_recipient?: string;
  inquiry_user_id?: string | null;
  inquiry_contact?: unknown;
  listing_kind?: string;
  can_propose_agreement?: boolean;
  management?: unknown;
  landlord?: unknown;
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
  toilets?: number;
  total_units?: number;
  available_units?: number;
  service_charge?: number;
  available_from?: string;
  furnished?: string;
  video_url?: string;
  amenities?: string[];
}

export type PropertyUpdateInput = Partial<
  Omit<
    PropertyCreateInput,
    | "google_place_id"
    | "formatted_address"
    | "address_line"
    | "city"
    | "video_url"
    | "available_from"
    | "service_charge"
  >
> & {
  city?: string | null;
  address_line?: string | null;
  formatted_address?: string | null;
  /** Null clears a place id after the pin moves. Omitted leaves the stored value. */
  google_place_id?: string | null;
  /** Null clears an optional detail. Omitted leaves the stored value. */
  video_url?: string | null;
  available_from?: string | null;
  service_charge?: number | null;
};

export interface PropertyDeletedDto {
  id: string;
  status: string;
  deleted_at: string;
}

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
  "unpublished",
  "reserved",
  "rented",
  "unavailable",
  "archived",
  "deleted",
];

function optionalImageUrl(...values: Array<string | null | undefined>): string | null {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return null;
}

/** Gallery rows in sort order. Cover is a flag, not a position. */
export function toPhotos(images: PropertyImageDto[] | null | undefined): PropertyPhoto[] {
  return [...(images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      id: img.id,
      url: img.url,
      isCover: img.is_cover,
      sortOrder: img.sort_order,
      thumbUrl: optionalImageUrl(img.thumb_url, img.thumbUrl),
      mediumUrl: optionalImageUrl(img.medium_url, img.mediumUrl),
    }));
}

const FURNISHED_VALUES = ["furnished", "semi-furnished", "unfurnished"] as const;

function readCount(
  primary: number | string | null | undefined,
  fallback?: number | string | null,
): number | undefined {
  const raw = primary ?? fallback;
  if (raw === null || raw === undefined || raw === "") return undefined;
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n)) return undefined;
  return Math.round(n);
}

/** `YYYY-MM-DD` from a date or datetime. Anything else is blank. */
function readDate(value: string | null | undefined): string {
  if (!value) return "";
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  return match ? match[1] : "";
}

function readFurnished(value: string | null | undefined): Property["furnished"] {
  return (FURNISHED_VALUES as readonly string[]).includes(value ?? "")
    ? (value as Property["furnished"])
    : "unfurnished";
}

/**
 * Backend `PropertyPublic` → frontend `Property`.
 * Fields the backend does not carry default to neutral values (never invented
 * content). Unit counts stay unset until `total_units` / `available_units`
 * are present. `city` prefers `dto.city` and falls back to `state` for older rows.
 */
export function toProperty(dto: PropertyDto): Property {
  const photos = toPhotos(dto.images);
  const images = photos.map((img) => img.url);
  const location = readPropertyLocation(dto);
  const totalUnits = readCount(dto.total_units, dto.totalUnits);
  let availableUnits = readCount(dto.available_units, dto.availableUnits);
  if (availableUnits !== undefined) {
    availableUnits = Math.max(0, availableUnits);
    if (totalUnits !== undefined) availableUnits = Math.min(Math.max(totalUnits, 0), availableUnits);
  }
  const serviceCharge = readCount(dto.service_charge, dto.serviceCharge);
  const video = (dto.video_url ?? dto.videoUrl ?? "").trim();
  return {
    id: dto.id,
    title: dto.title,
    type: dto.property_type as PropertyType,
    bedrooms: dto.bedrooms ?? 0,
    bathrooms: dto.bathrooms ?? 0,
    toilets: readCount(dto.toilets) ?? 0,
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
    serviceCharge,
    totalUnits,
    availableUnits,
    availableFrom: readDate(dto.available_from ?? dto.availableFrom),
    status: (PROPERTY_STATUSES.includes(dto.status) ? dto.status : "draft") as PropertyStatus,
    inspected: dto.inspected,
    lastInspectedAt: dto.last_inspected_at ?? undefined,
    landlordId: dto.owner_user_id,
    agentId: dto.agent_user_id ?? undefined,
    agentManaged: Boolean(dto.agent_managed),
    ownerAuthorityApproved: dto.owner_authority_approved ?? undefined,
    managingAgent: toPublicPerson(dto.managing_agent),
    inquiryRecipient: readInquiryRecipient(dto.inquiry_recipient),
    inquiryUserId: dto.inquiry_user_id ?? null,
    inquiryContact: toPublicPerson(dto.inquiry_contact),
    listingKind: readListingKind(dto.listing_kind),
    canProposeAgreement:
      typeof dto.can_propose_agreement === "boolean" ? dto.can_propose_agreement : undefined,
    management: toPropertyManagement(dto.management),
    landlord: toPublicPerson(dto.landlord),
    description: dto.description ?? "",
    amenities: dto.amenities ?? [],
    images,
    photos,
    videoUrl: video || undefined,
    furnished: readFurnished(dto.furnished),
    createdAt: dto.created_at,
    savedCount: 0, // no count exposed by the backend; not displayed
    rentedByUserId: dto.rented_by_user_id ?? null,
    rentedAt: dto.rented_at ?? null,
    deletedAt: dto.deleted_at ?? null,
    publishedAt: dto.published_at,
    rentFrequency: dto.rent_frequency || "annually",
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
    rent_frequency: draft.rentFrequency,
    bedrooms: draft.bedrooms,
    bathrooms: draft.bathrooms,
    toilets: draft.toilets,
    total_units: draft.totalUnits,
    available_units: draft.availableUnits,
    service_charge: draft.serviceCharge,
    available_from: draft.availableFrom || undefined,
    furnished: draft.furnished,
    video_url: draft.videoUrl || undefined,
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

export interface MineListOptions {
  status?: string;
  limit?: number;
}

/**
 * Caller's inventory. Prefers `GET /api/v1/properties/mine`, and falls back to
 * `GET /api/v1/properties?mine=true` when the alias is not deployed yet.
 * Default page size is 200 so owned and managed rows are not truncated.
 */
export async function listMyProperties(options: MineListOptions = {}): Promise<PropertyDto[]> {
  const query = { status: options.status, limit: options.limit ?? 200 };
  try {
    return await api.get<PropertyDto[]>("/api/v1/properties/mine", { query });
  } catch (err) {
    if (isApiError(err) && err.kind === "not_found") {
      return api.get<PropertyDto[]>("/api/v1/properties", { query: { mine: true, ...query } });
    }
    throw err;
  }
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

/**
 * POST /api/v1/properties/{id}/publish.
 * From draft, unpublished, or rented (relist). Already published is a no-op.
 */
export function publishProperty(id: string): Promise<PropertyDto> {
  return api.post<PropertyDto>(`/api/v1/properties/${encodeURIComponent(id)}/publish`);
}

/** POST /api/v1/properties/{id}/unpublish — published → unpublished. Draft or rented is 409. */
export function unpublishProperty(id: string): Promise<PropertyDto> {
  return api.post<PropertyDto>(`/api/v1/properties/${encodeURIComponent(id)}/unpublish`);
}

/** DELETE /api/v1/properties/{id} — soft-delete. 409 while a paid rental is active. */
export function deleteProperty(id: string): Promise<PropertyDeletedDto> {
  return api.delete<PropertyDeletedDto>(`/api/v1/properties/${encodeURIComponent(id)}`);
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

/** DELETE /api/v1/properties/{id}/images/{imageId} — unlink an image. The stored object is removed too. */
export function detachPropertyImage(propertyId: string, imageId: string): Promise<{ ok: boolean }> {
  return api.delete<{ ok: boolean }>(
    `/api/v1/properties/${encodeURIComponent(propertyId)}/images/${encodeURIComponent(imageId)}`,
  );
}

/** POST /api/v1/properties/{id}/images/{imageId}/cover — one cover, the others cleared. */
export function setPropertyCover(propertyId: string, imageId: string): Promise<PropertyImageDto> {
  return api.post<PropertyImageDto>(
    `/api/v1/properties/${encodeURIComponent(propertyId)}/images/${encodeURIComponent(imageId)}/cover`,
  );
}

/**
 * PUT /api/v1/properties/{id}/images/order.
 * `imageIds` must list every current image exactly once. sort_order becomes the index.
 */
export function reorderPropertyImages(propertyId: string, imageIds: string[]): Promise<PropertyImageDto[]> {
  return api.put<PropertyImageDto[]>(
    `/api/v1/properties/${encodeURIComponent(propertyId)}/images/order`,
    { image_ids: imageIds },
  );
}
