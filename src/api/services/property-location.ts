/**
 * Property location fields for Fanecto-Backend PR #1.
 *
 * Snake_case on the wire. Reads tolerate the fields being absent (and a
 * camelCase copy) until that API is deployed. Writes send both coordinates
 * or neither — a single side is a 422.
 */

import {
  LOCATION_FIELD_LIMITS,
  clipLocationText,
  clipPlaceId,
  readCoordinate,
  readText,
} from "../../lib/fanecto/location-model.ts";

export interface PropertyLocationDraft {
  city?: string | null;
  state?: string | null;
  area?: string | null;
  addressHint?: string | null;
  formattedAddress?: string | null;
  googlePlaceId?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
}

export interface PropertyLocationWrite {
  city?: string;
  state?: string;
  area?: string;
  address_line?: string;
  formatted_address?: string;
  google_place_id?: string;
  latitude?: number;
  longitude?: number;
}

export interface PropertyLocationRead {
  city: string;
  state: string;
  area: string;
  addressHint: string;
  formattedAddress?: string;
  googlePlaceId?: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
}

/**
 * Finite pair inside the API's ranges, or nothing.
 * One side alone is omitted so the request is not rejected.
 */
export function apiCoordinatePair(
  latitude: unknown,
  longitude: unknown,
): { latitude: number; longitude: number } | undefined {
  const lat = readCoordinate(latitude);
  const lng = readCoordinate(longitude);
  if (lat === undefined || lng === undefined) return undefined;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return undefined;
  return { latitude: lat, longitude: lng };
}

/** Create/update body fragment. Does not include read-only `distance_km`. */
export function propertyLocationPayload(draft: PropertyLocationDraft): PropertyLocationWrite {
  const payload: PropertyLocationWrite = {};
  const city = clipLocationText(draft.city, LOCATION_FIELD_LIMITS.city);
  const state = readText(draft.state);
  const area = readText(draft.area);
  const addressLine = clipLocationText(draft.addressHint, LOCATION_FIELD_LIMITS.address_line);
  // Canonical Google string. Kept even when the landlord later edits address_line.
  const formatted = clipLocationText(draft.formattedAddress, LOCATION_FIELD_LIMITS.formatted_address);
  const placeId = clipPlaceId(draft.googlePlaceId);
  if (city) payload.city = city;
  if (state) payload.state = state;
  if (area) payload.area = area;
  if (addressLine) payload.address_line = addressLine;
  if (formatted) payload.formatted_address = formatted;
  if (placeId) payload.google_place_id = placeId;
  const pair = apiCoordinatePair(draft.latitude, draft.longitude);
  if (pair) {
    payload.latitude = pair.latitude;
    payload.longitude = pair.longitude;
  }
  return payload;
}

/** Read path. Older rows have no `city`; fall back to `state`. */
export function readPropertyLocation(dto: object): PropertyLocationRead {
  const row = dto as Record<string, unknown>;
  const pair = apiCoordinatePair(row.latitude, row.longitude);
  const distance = readCoordinate(row.distance_km ?? row.distanceKm);
  return {
    city: readText(row.city) ?? readText(row.state) ?? "",
    state: readText(row.state) ?? "",
    area: readText(row.area) ?? "",
    addressHint: readText(row.address_line) ?? readText(row.addressLine) ?? "",
    formattedAddress: readText(row.formatted_address) ?? readText(row.formattedAddress),
    googlePlaceId: readText(row.google_place_id) ?? readText(row.googlePlaceId),
    latitude: pair?.latitude,
    longitude: pair?.longitude,
    distanceKm: distance,
  };
}

const BBOX_KEYS = ["min_lat", "max_lat", "min_lng", "max_lng"] as const;
const NEAR_KEYS = ["lat", "lng", "radius_km"] as const;

export interface PropertyGeoQuery {
  min_lat?: number;
  max_lat?: number;
  min_lng?: number;
  max_lng?: number;
  lat?: number;
  lng?: number;
  radius_km?: number;
}

/**
 * List filters. All four box edges, or all three near params, or neither.
 * A partial set is the backend's 422, rejected here before the request.
 */
export function propertyListGeoParams(options: PropertyGeoQuery = {}): Record<string, number> {
  const box = BBOX_KEYS.filter((key) => options[key] !== undefined && options[key] !== null);
  const near = NEAR_KEYS.filter((key) => options[key] !== undefined && options[key] !== null);
  if (box.length !== 0 && box.length !== BBOX_KEYS.length) {
    throw new Error("min_lat, max_lat, min_lng, and max_lng must be provided together");
  }
  if (near.length !== 0 && near.length !== NEAR_KEYS.length) {
    throw new Error("lat, lng, and radius_km must be provided together");
  }
  const params: Record<string, number> = {};
  for (const key of [...box, ...near]) {
    const value = options[key];
    if (typeof value === "number" && Number.isFinite(value)) params[key] = value;
  }
  return params;
}
