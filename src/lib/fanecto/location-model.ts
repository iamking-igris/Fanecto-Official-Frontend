/**
 * Pure location rules for the listing wizard and the property API.
 *
 * Nothing in this module touches `window` or the Maps script. The browser
 * loader lives in `google-maps.ts` and calls these helpers so the request
 * shape can be tested without a key.
 */

export interface GeocodeResult {
  latitude: number;
  longitude: number;
  label: string;
  formattedAddress?: string;
  city?: string;
  area?: string;
  /** Google place id when the result came from a place record. */
  placeId?: string;
}

export interface AddressSuggestion {
  placeId: string;
  description: string;
}

/**
 * A pin update from the picker.
 * `googlePlaceId: null` clears the selected suggestion (drag, click, free
 * geocode, or current location). Omit it to leave the stored id alone.
 */
export interface PinUpdate {
  latitude: number;
  longitude: number;
  /** `null` clears a stale canonical address (the pin moved and reverse geocode has not returned). */
  formattedAddress?: string | null;
  /** `null` clears the selected suggestion. */
  googlePlaceId?: string | null;
}

/** User-facing geocoder failure. `message` is safe to render verbatim. */
export class GeocodeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeocodeError";
  }
}

export const ADDRESS_NOT_FOUND =
  "We couldn't find that place in Nigeria. Add a street or area, or move the pin on the map.";

export const MAPS_NOT_CONFIGURED =
  "Address search and satellite imagery are unavailable. You can still place a pin on the street map.";

export const MAPS_AUTH_FAILED =
  "Google Maps could not be authorized. You can still use the street map.";

export const MAPS_LOAD_FAILED =
  "Google Maps could not load. Check your connection or use the street map.";

export const OUTSIDE_NIGERIA_PIN =
  "That pin is outside Nigeria. Move it back into the country.";

export const OUTSIDE_NIGERIA_HERE =
  "Your current location is outside Nigeria. Search for the property address instead.";

/** Street-level view used when a place or pin is chosen. */
export const STREET_LEVEL_ZOOM = 17;

/** Country view used before any pin exists. */
export const OVERVIEW_ZOOM = 6;

/** Places API (New) fields required to place an accurate pin. */
export const PLACE_DETAIL_FIELDS = ["id", "location", "formattedAddress", "addressComponents"] as const;

/** Libraries requested through `google.maps.importLibrary` (weekly channel). */
export const GOOGLE_MAP_LIBRARIES = ["maps", "places", "geocoding"] as const;

export const MIN_SUGGESTION_CHARS = 3;

/**
 * Browser geolocation for "Use my current location".
 * `maximumAge: 0` refuses a cached fix; `enableHighAccuracy` asks for GPS.
 */
export const HIGH_ACCURACY_GEOLOCATION: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 12_000,
  maximumAge: 0,
};

/** Backend column limits (Fanecto-Backend PR #1). */
export const LOCATION_FIELD_LIMITS = {
  formatted_address: 500,
  google_place_id: 512,
  city: 128,
  address_line: 500,
} as const;

export const FALLBACK_CENTER = { latitude: 9.082, longitude: 8.6753 };

export const NG_BOUNDS = {
  south: 4.0,
  north: 13.9,
  west: 2.5,
  east: 14.8,
};

type EnvBag = Record<string, unknown> | undefined;

function publicEnv(name: string): string {
  const bag = (import.meta as unknown as { env?: EnvBag }).env;
  const fromVite = bag?.[name];
  if (typeof fromVite === "string" && fromVite.trim()) return fromVite.trim();
  if (typeof process !== "undefined" && typeof process.env?.[name] === "string") {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  return "";
}

export function googleMapsApiKey(): string {
  return publicEnv("VITE_GOOGLE_MAPS_API_KEY");
}

export function readText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

export function readCoordinate(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

export function clipLocationText(value: unknown, max: number): string | undefined {
  const text = readText(value);
  if (!text) return undefined;
  return text.length > max ? text.slice(0, max) : text;
}

/** A place id longer than the column is omitted rather than truncated into a different id. */
export function clipPlaceId(value: unknown): string | undefined {
  const text = readText(value);
  if (!text || text.length > LOCATION_FIELD_LIMITS.google_place_id) return undefined;
  return text;
}

export function isNigeriaCoordinate(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= NG_BOUNDS.south &&
    latitude <= NG_BOUNDS.north &&
    longitude >= NG_BOUNDS.west &&
    longitude <= NG_BOUNDS.east
  );
}

/**
 * A listing pin is usable only when both values are real, in-range numbers
 * inside Nigeria. `0,0` is the classic "no coordinate" sentinel.
 */
export function hasValidCoordinates(
  latitude?: number | null,
  longitude?: number | null,
): latitude is number {
  if (typeof latitude !== "number" || typeof longitude !== "number") return false;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return false;
  if (latitude === 0 && longitude === 0) return false;
  return isNigeriaCoordinate(latitude, longitude);
}

/** Address associated with a successfully resolved or explicitly placed pin. */
export interface PinnedAddress {
  address: string;
  latitude: number;
  longitude: number;
}

export function matchesPinnedAddress(
  pin: PinnedAddress | null,
  address: string,
  latitude?: number | null,
  longitude?: number | null,
): boolean {
  const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
  return Boolean(
    pin && normalize(address) && normalize(pin.address) === normalize(address) &&
    hasValidCoordinates(latitude, longitude) &&
    Math.abs(pin.latitude - latitude) < 1e-8 &&
    Math.abs(pin.longitude - (longitude as number)) < 1e-8,
  );
}

export function locationValidationMessage(input: {
  addressText: string;
  pinReady: boolean;
  confirmed: boolean;
}): string | null {
  if (!input.addressText) return "Enter the property address.";
  if (!input.pinReady) {
    return "Select a Nigerian location from suggestions or set the pin on the map.";
  }
  if (!input.confirmed) return "Confirm the map pin before continuing.";
  return null;
}

export function geolocationErrorMessage(code: number | undefined): string {
  if (code === 1) return "Location permission was denied. Allow location access, or search for the address.";
  if (code === 2) return "Your location is unavailable. Search for the address or drop the pin.";
  if (code === 3) return "Finding your location timed out. Try again, or search for the address.";
  return "This browser could not share your current location.";
}

export function describeMapsFailure(
  error: unknown,
  service: "maps" | "places" | "geocoding" = "maps",
): string {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const denied = /referer|referrer|RefererNotAllowed|ApiTargetBlocked|InvalidKey|ExpiredKey|ApiNotActivated|not activated|REQUEST_DENIED|PERMISSION_DENIED|Places API|not authorized/i.test(message);
  const limited = /OVER_QUERY_LIMIT|RESOURCE_EXHAUSTED|quota|billing/i.test(message);
  if (service === "places") {
    return "Address suggestions are temporarily unavailable. Enter the full address or place the pin manually.";
  }
  if (service === "geocoding") {
    return "Address lookup is temporarily unavailable. You can still place or confirm a pin manually.";
  }
  if (denied) return MAPS_AUTH_FAILED;
  if (limited) return "Google Maps is temporarily unavailable. You can still use the street map.";
  return MAPS_LOAD_FAILED;
}

/**
 * Autocomplete query. The typed text is sent as-is.
 * City and area are not appended: the wizard defaults those to Lagos / Yaba,
 * and stitching them onto every keystroke both hides suggestions and drops
 * the pin on the wrong neighbourhood. Nigeria comes from `includedRegionCodes`.
 */
export function buildAutocompleteRequest(input: string): {
  input: string;
  includedRegionCodes: ["ng"];
  region: "ng";
  language: "en";
  locationBias: { south: number; west: number; north: number; east: number };
} | null {
  const trimmed = input.trim();
  if (trimmed.length < MIN_SUGGESTION_CHARS) return null;
  return {
    input: trimmed,
    includedRegionCodes: ["ng"],
    region: "ng",
    language: "en",
    locationBias: {
      south: NG_BOUNDS.south,
      west: NG_BOUNDS.west,
      north: NG_BOUNDS.north,
      east: NG_BOUNDS.east,
    },
  };
}

export function buildGeocodeRequest(query: string): {
  address: string;
  componentRestrictions: { country: "NG" };
  region: "NG";
} | null {
  const address = query.trim();
  if (!address) return null;
  return {
    address,
    componentRestrictions: { country: "NG" },
    region: "NG",
  };
}

export function buildReverseGeocodeRequest(latitude: number, longitude: number): {
  location: { lat: number; lng: number };
  region: "NG";
} {
  return { location: { lat: latitude, lng: longitude }, region: "NG" };
}

/** Params on the Maps JavaScript bootstrap URL. Libraries are added by `importLibrary`. */
export function googleMapsBootstrapParams(
  key: string,
  libraries: readonly string[] = GOOGLE_MAP_LIBRARIES,
): URLSearchParams {
  return new URLSearchParams({
    key,
    v: "weekly",
    language: "en",
    region: "NG",
    loading: "async",
    libraries: libraries.join(","),
    callback: "google.maps.__ib__",
  });
}

export function predictionLabel(text: unknown): string {
  if (typeof text === "string") return text.trim();
  if (text && typeof text === "object") {
    const record = text as { text?: unknown; toString?: () => string };
    if (typeof record.text === "string" && record.text.trim()) return record.text.trim();
    if (typeof record.toString === "function") {
      const rendered = record.toString();
      if (rendered && rendered !== "[object Object]") return rendered.trim();
    }
  }
  return "";
}

export function suggestionFromPrediction(prediction: unknown): AddressSuggestion | null {
  if (!prediction || typeof prediction !== "object") return null;
  const row = prediction as { placeId?: unknown; place_id?: unknown; text?: unknown; description?: unknown };
  const placeId = readText(row.placeId) ?? readText(row.place_id);
  const description = predictionLabel(row.text) || predictionLabel(row.description);
  if (!placeId || !description) return null;
  return { placeId, description };
}

/**
 * Place id to store. Only an explicit suggestion selection sets it.
 * Drag, click, free-text geocode, and current location clear it: the pin is
 * no longer that place.
 */
export function googlePlaceIdAfter(
  action: "suggestion" | "manual",
  suggestionPlaceId?: string | null,
): string | null {
  if (action === "suggestion") return readText(suggestionPlaceId) ?? null;
  return null;
}

/**
 * Manual pin moves keep the coordinates the user chose. Reverse geocoding
 * updates the address text only — it must not snap the pin to a rooftop or
 * a neighbourhood centroid.
 */
export function pinAfterManualMove(
  dragged: { latitude: number; longitude: number },
  reversed: { formattedAddress?: string } | null,
): PinUpdate {
  return {
    latitude: dragged.latitude,
    longitude: dragged.longitude,
    formattedAddress: reversed?.formattedAddress ?? null,
    googlePlaceId: null,
  };
}

export function readLatLng(location: unknown): { latitude: number; longitude: number } | null {
  if (!location || typeof location !== "object") return null;
  const loc = location as { lat?: unknown; lng?: unknown };
  const lat = typeof loc.lat === "function" ? (loc.lat as () => unknown)() : loc.lat;
  const lng = typeof loc.lng === "function" ? (loc.lng as () => unknown)() : loc.lng;
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { latitude: lat, longitude: lng };
}

interface NormalizedComponent {
  longText: string;
  shortText: string;
  types: string[];
}

function normalizeComponents(raw: unknown): NormalizedComponent[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as {
      longText?: unknown;
      long_name?: unknown;
      shortText?: unknown;
      short_name?: unknown;
      types?: unknown;
    };
    const longText = readText(row.longText) ?? readText(row.long_name) ?? "";
    const shortText = readText(row.shortText) ?? readText(row.short_name) ?? longText;
    const types = Array.isArray(row.types) ? row.types.filter((type): type is string => typeof type === "string") : [];
    if (!longText && !shortText) return [];
    return [{ longText: longText || shortText, shortText: shortText || longText, types }];
  });
}

function componentValue(components: NormalizedComponent[], types: string[]): string | undefined {
  for (const type of types) {
    const component = components.find((item) => item.types.includes(type));
    if (component?.longText) return component.longText;
  }
  return undefined;
}

/**
 * Same split the wizard already used: locality, then LGA
 * (`administrative_area_level_2`), becomes city. Neighbourhood / sublocality
 * becomes area. There is no separate LGA column.
 */
export function nigerianAdminFields(components: NormalizedComponent[]): {
  city?: string;
  area?: string;
  countryCode?: string;
} {
  const country = components.find((item) => item.types.includes("country"));
  return {
    city: componentValue(components, ["locality", "administrative_area_level_2"]),
    area: componentValue(components, ["sublocality_level_1", "neighborhood", "sublocality"]),
    countryCode: country?.shortText,
  };
}

export interface NormalizedPlace {
  latitude: number;
  longitude: number;
  formattedAddress?: string;
  placeId?: string;
  city?: string;
  area?: string;
  countryCode?: string;
  locationType?: string;
  partialMatch?: boolean;
  types?: string[];
}

/** Accepts a Places API (New) `Place` or a legacy geocoder result. */
export function normalizePlace(raw: unknown): NormalizedPlace | null {
  if (!raw || typeof raw !== "object") return null;
  const place = raw as Record<string, unknown>;
  const geometry = place.geometry && typeof place.geometry === "object"
    ? (place.geometry as Record<string, unknown>)
    : undefined;
  const coords = readLatLng(place.location) ?? readLatLng(geometry?.location);
  if (!coords) return null;
  const admin = nigerianAdminFields(normalizeComponents(place.addressComponents ?? place.address_components));
  const types = Array.isArray(place.types)
    ? place.types.filter((type): type is string => typeof type === "string")
    : undefined;
  return {
    ...coords,
    formattedAddress: readText(place.formattedAddress) ?? readText(place.formatted_address),
    placeId: readText(place.id) ?? readText(place.place_id) ?? readText(place.placeId),
    city: admin.city,
    area: admin.area,
    countryCode: admin.countryCode,
    locationType: typeof geometry?.location_type === "string" ? geometry.location_type : undefined,
    partialMatch: place.partial_match === true || place.partialMatch === true,
    types,
  };
}

export function acceptNigerianPlace(place: NormalizedPlace): boolean {
  if (place.countryCode && place.countryCode.toUpperCase() !== "NG") return false;
  return hasValidCoordinates(place.latitude, place.longitude);
}

function geocodeScore(place: NormalizedPlace): number {
  const precision =
    place.locationType === "ROOFTOP"
      ? 0
      : place.locationType === "RANGE_INTERPOLATED"
        ? 1
        : place.locationType === "GEOMETRIC_CENTER"
          ? 2
          : place.locationType === "APPROXIMATE"
            ? 3
            : 2;
  const types = place.types ?? [];
  const specificity = types.some((type) => type === "street_address" || type === "premise" || type === "subpremise")
    ? 0
    : types.includes("route")
      ? 1
      : types.some((type) => type === "neighborhood" || type === "sublocality" || type === "sublocality_level_1")
        ? 2
        : 3;
  return precision * 10 + specificity + (place.partialMatch ? 20 : 0);
}

/** Prefer a rooftop / street result in Nigeria over an approximate city centroid. */
export function pickBestGeocode(results: NormalizedPlace[]): NormalizedPlace | null {
  const accepted = results.filter(acceptNigerianPlace);
  if (!accepted.length) return null;
  return [...accepted].sort((a, b) => geocodeScore(a) - geocodeScore(b))[0] ?? null;
}

export function toGeocodeResult(place: NormalizedPlace): GeocodeResult {
  const formattedAddress = place.formattedAddress;
  return {
    latitude: place.latitude,
    longitude: place.longitude,
    label: formattedAddress || "Confirmed Nigerian location",
    formattedAddress,
    city: place.city,
    area: place.area,
    placeId: place.placeId,
  };
}

/** Drops stale autocomplete or reverse-geocode responses. */
export class RequestGate {
  private latest = 0;

  next(): number {
    this.latest += 1;
    return this.latest;
  }

  isCurrent(id: number): boolean {
    return id === this.latest;
  }
}

export function propertyDirectionsUrl(latitude: number, longitude: number): string {
  const lat = latitude.toFixed(6);
  const lng = longitude.toFixed(6);
  return `https://www.google.com/maps/search/?api=1&query=${lat}%2C${lng}`;
}

export function osmEmbedSrc(latitude: number, longitude: number): string {
  const lat = Number(latitude.toFixed(6));
  const lng = Number(longitude.toFixed(6));
  const span = 0.01;
  const bbox = [lng - span, lat - span, lng + span, lat + span].map((value) => value.toFixed(6)).join("%2C");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
}
