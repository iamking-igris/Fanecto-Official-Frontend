/**
 * Address → pin helpers for the landlord/agent listing Location step.
 */

export interface GeocodeResult {
  latitude: number;
  longitude: number;
  label: string;
  formattedAddress?: string;
  city?: string;
  area?: string;
}

export interface AddressSuggestion {
  placeId: string;
  description: string;
}

/** User-facing geocoder failure. `message` is safe to render verbatim. */
export class GeocodeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeocodeError";
  }
}

/** Result copy used when every provider answers but nothing matches. */
export const ADDRESS_NOT_FOUND =
  "We couldn't find that place in Nigeria. Add city/area or move the pin on the map.";

const GOOGLE_MAPS_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? "";

/**
 * A listing pin is usable only when both values are real, in-range numbers.
 * `0,0` is rejected — it is the classic "no coordinate" sentinel, and no
 * property in this marketplace sits in the Gulf of Guinea.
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

export const FALLBACK_CENTER = { latitude: 9.082, longitude: 8.6753 };

const NG_BOUNDS = {
  south: 4.0,
  north: 13.9,
  west: 2.5,
  east: 14.8,
};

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
 * The gate the Location step's Continue button and the Publish button share.
 * Returns `null` when the location is complete, otherwise the message to show.
 */
export function locationValidationMessage(input: {
  /** Trimmed full address text. */
  addressText: string;
  /** Result of `hasValidCoordinates`. */
  pinReady: boolean;
  /** The landlord pressed "Use this pin" for the current pin. */
  confirmed: boolean;
}): string | null {
  if (!input.addressText) return "Enter the property address.";
  if (!input.pinReady) {
    return "Select a Nigerian location from suggestions or set the pin on the map.";
  }
  if (!input.confirmed) return "Confirm the map pin before continuing.";
  return null;
}

export function googleMapsApiKey(): string {
  return GOOGLE_MAPS_KEY;
}

interface GoogleMapsGlobal {
  maps: {
    __loaded?: boolean;
    Map: new (
      element: HTMLElement,
      options: Record<string, unknown>,
    ) => GoogleMapInstance;
    Marker: new (options: Record<string, unknown>) => GoogleMarkerInstance;
    Geocoder: new () => {
      geocode: (
        request: Record<string, unknown>,
        callback: (results: GoogleGeocodeResult[] | null, status: string) => void,
      ) => void;
    };
    places: {
      AutocompleteService: new () => {
        getPlacePredictions: (
          request: Record<string, unknown>,
          callback: (predictions: GooglePrediction[] | null, status: string) => void,
        ) => void;
      };
      PlacesService: new (element: HTMLElement) => {
        getDetails: (
          request: Record<string, unknown>,
          callback: (place: GooglePlaceResult | null, status: string) => void,
        ) => void;
      };
    };
    event: {
      clearInstanceListeners: (instance: unknown) => void;
    };
  };
}

interface GoogleMapInstance {
  setCenter: (position: { lat: number; lng: number }) => void;
  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  panTo: (position: { lat: number; lng: number }) => void;
  invalidateSize?: () => void;
  addListener: (event: string, callback: (event?: unknown) => void) => unknown;
}

interface GoogleMarkerInstance {
  setMap: (map: GoogleMapInstance | null) => void;
  setPosition: (position: { lat: number; lng: number }) => void;
  addListener: (event: string, callback: () => void) => unknown;
  getPosition: () => { lat: () => number; lng: () => number } | null;
}

interface GooglePrediction {
  place_id?: string;
  description?: string;
}

interface GooglePlaceAddressComponent {
  long_name?: string;
  short_name?: string;
  types?: string[];
}

interface GooglePlaceResult {
  formatted_address?: string;
  address_components?: GooglePlaceAddressComponent[];
  geometry?: {
    location?: {
      lat: () => number;
      lng: () => number;
    };
  };
}

type GoogleGeocodeResult = GooglePlaceResult;

interface GoogleWindow extends Window {
  google?: GoogleMapsGlobal;
}

export interface GoogleMapHandle {
  setPin: (latitude: number, longitude: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  dispose: () => void;
}

let googleMapsPromise: Promise<GoogleMapsGlobal> | null = null;

export async function loadGoogleMaps(): Promise<GoogleMapsGlobal | null> {
  if (!GOOGLE_MAPS_KEY) return null;
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise<GoogleMapsGlobal>((resolve, reject) => {
    const existing = (window as GoogleWindow).google?.maps;
    if (existing) {
      resolve((window as GoogleWindow).google as GoogleMapsGlobal);
      return;
    }

    const scriptId = "fanecto-google-maps";
    const previous = document.getElementById(scriptId);
    if (previous) {
      const maxAttempts = 100;
      let attempts = 0;
      const wait = window.setInterval(() => {
        attempts += 1;
        const google = (window as GoogleWindow).google;
        if (google?.maps) {
          window.clearInterval(wait);
          resolve(google);
        } else if (attempts >= maxAttempts) {
          window.clearInterval(wait);
          reject(new Error("Google Maps did not load."));
        }
      }, 100);
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_MAPS_KEY)}&libraries=places&region=NG&language=en`;
    script.onload = () => {
      const google = (window as GoogleWindow).google;
      if (google?.maps) resolve(google);
      else reject(new Error("Google Maps did not initialise."));
    };
    script.onerror = () => reject(new Error("Google Maps could not load. Check the key, referrer restriction and network."));
    document.head.appendChild(script);
  }).catch((error) => {
    googleMapsPromise = null;
    throw error;
  });

  return googleMapsPromise;
}

function componentValue(
  components: GooglePlaceAddressComponent[] | undefined,
  types: string[],
): string | undefined {
  for (const type of types) {
    const component = components?.find((item) => item.types?.includes(type));
    if (component?.long_name) return component.long_name;
  }
  return undefined;
}

function placeFields(place: GooglePlaceResult): Omit<GeocodeResult, "latitude" | "longitude"> {
  const components = place.address_components;
  const country = components?.find((item) => item.types?.includes("country"))?.short_name;
  if (country && country !== "NG") throw new GeocodeError(ADDRESS_NOT_FOUND);

  const city = componentValue(components, ["locality", "administrative_area_level_2"]);
  const area = componentValue(components, [
    "sublocality_level_1",
    "neighborhood",
    "sublocality",
  ]);

  return {
    label: place.formatted_address || "Confirmed Nigerian location",
    formattedAddress: place.formatted_address,
    city,
    area,
  };
}

export async function getAddressSuggestions(
  input: string,
  city = "",
  area = "",
): Promise<AddressSuggestion[]> {
  const google = await loadGoogleMaps();
  if (!google) throw new GeocodeError(
    "Google Maps is not configured. Set VITE_GOOGLE_MAPS_API_KEY to enable address search.",
  );

  const trimmed = input.trim();
  if (!trimmed) return [];
  const composed = [trimmed, area.trim(), city.trim(), "Nigeria"]
    .filter((part, index, all) => part && all.indexOf(part) === index)
    .join(", ");

  const service = new google.maps.places.AutocompleteService();
  return new Promise((resolve, reject) => {
    service.getPlacePredictions(
      {
        input: composed,
        componentRestrictions: { country: "ng" },
        types: ["geocode", "establishment"],
      },
      (predictions, status) => {
        if (status === "OK" && predictions) {
          resolve(predictions
            .filter((item) => item.place_id && item.description)
            .map((item) => ({ placeId: item.place_id as string, description: item.description as string })));
        } else if (status === "ZERO_RESULTS") {
          resolve([]);
        } else if (status === "OVER_QUERY_LIMIT" || status === "REQUEST_DENIED") {
          reject(new GeocodeError("Google address search is unavailable. Check the API key and billing/quota."));
        } else {
          resolve([]);
        }
      },
    );
  });
}

export async function getPlaceDetails(placeId: string): Promise<GeocodeResult | null> {
  const google = await loadGoogleMaps();
  if (!google) return null;

  const service = new google.maps.places.PlacesService(document.createElement("div"));
  return new Promise((resolve, reject) => {
    service.getDetails(
      { placeId, fields: ["geometry", "formatted_address", "address_components"] },
      (place, status) => {
        if (status !== "OK" || !place?.geometry?.location) {
          resolve(null);
          return;
        }
        try {
          const latitude = place.geometry.location.lat();
          const longitude = place.geometry.location.lng();
          if (!hasValidCoordinates(latitude, longitude)) {
            reject(new GeocodeError(ADDRESS_NOT_FOUND));
            return;
          }
          resolve({ latitude, longitude, ...placeFields(place) });
        } catch (error) {
          reject(error instanceof GeocodeError ? error : new GeocodeError(ADDRESS_NOT_FOUND));
        }
      },
    );
  });
}

export async function geocodeAddress(
  query: string,
  city = "",
  area = "",
  signal?: AbortSignal,
): Promise<GeocodeResult> {
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const google = await loadGoogleMaps();
  if (!google) {
    throw new GeocodeError(
      "Google Maps is not configured. Set VITE_GOOGLE_MAPS_API_KEY to enable address search.",
    );
  }

  const trimmed = query.trim();
  if (!trimmed) throw new GeocodeError("Enter the full address of the property.");
  const composed = [trimmed, area.trim(), city.trim(), "Nigeria"]
    .filter((part, index, all) => part && all.indexOf(part) === index)
    .join(", ");

  const geocoder = new google.maps.Geocoder();
  return new Promise((resolve, reject) => {
    geocoder.geocode(
      { address: composed, componentRestrictions: { country: "NG" }, region: "NG" },
      (results, status) => {
        if (status !== "OK" || !results?.length) {
          reject(new GeocodeError(status === "ZERO_RESULTS" ? ADDRESS_NOT_FOUND : "Google address search is unavailable. Check the API key and try again."));
          return;
        }
        for (const result of results) {
          const location = result.geometry?.location;
          if (!location) continue;
          const latitude = location.lat();
          const longitude = location.lng();
          if (!hasValidCoordinates(latitude, longitude)) continue;
          try {
            resolve({ latitude, longitude, ...placeFields(result) });
            return;
          } catch (error) {
            reject(error);
            return;
          }
        }
        reject(new GeocodeError(ADDRESS_NOT_FOUND));
      },
    );
  });
}

export async function reverseGeocode(
  latitude: number,
  longitude: number,
): Promise<string | null> {
  if (!hasValidCoordinates(latitude, longitude)) return null;
  try {
    const google = await loadGoogleMaps();
    if (!google) return null;
    const geocoder = new google.maps.Geocoder();
    return await new Promise((resolve) => {
      geocoder.geocode(
        { location: { lat: latitude, lng: longitude }, region: "NG" },
        (results, status) => {
          if (status !== "OK" || !results?.length) {
            resolve(null);
            return;
          }
          resolve(results[0].formatted_address || null);
        },
      );
    });
  } catch {
    return null;
  }
}

export async function createGoogleMap(
  container: HTMLElement,
  latitude: number,
  longitude: number,
  onMove: (latitude: number, longitude: number) => void,
): Promise<GoogleMapHandle | null> {
  const google = await loadGoogleMaps();
  if (!google) return null;

  let marker: GoogleMarkerInstance | null = null;
  const map = new google.maps.Map(container, {
    center: { lat: latitude, lng: longitude },
    zoom: 16,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    gestureHandling: "greedy",
  });

  const setPin = (lat: number, lng: number) => {
    const position = { lat, lng };
    if (!marker) {
      marker = new google.maps.Marker({
        map,
        position,
        draggable: true,
        title: "Drag to move the property pin",
      });
      marker.addListener("dragend", () => {
        const point = marker?.getPosition();
        if (point) onMove(point.lat(), point.lng());
      });
    } else {
      marker.setPosition(position);
    }
    map.panTo(position);
  };

  setPin(latitude, longitude);
  map.addListener("click", (event: unknown) => {
    const click = event as { latLng?: { lat: () => number; lng: () => number } };
    const latLng = click.latLng;
    if (latLng) onMove(latLng.lat(), latLng.lng());
  });

  return {
    setPin,
    zoomIn: () => map.setZoom(Number((map as unknown as { getZoom?: () => number }).getZoom?.() ?? 16) + 1),
    zoomOut: () => map.setZoom(Math.max(1, Number((map as unknown as { getZoom?: () => number }).getZoom?.() ?? 16) - 1)),
    dispose: () => {
      google.maps.event.clearInstanceListeners(map);
      if (marker) {
        google.maps.event.clearInstanceListeners(marker);
        marker.setMap(null);
      }
    },
  };
}
