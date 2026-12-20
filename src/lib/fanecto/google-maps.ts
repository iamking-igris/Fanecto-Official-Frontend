/**
 * Client-only Google Maps loader.
 *
 * Uses the weekly channel and Places API (New): `AutocompleteSuggestion` and
 * `Place.fetchFields`. The legacy `AutocompleteService` / `PlacesService`
 * path is not called — new Cloud projects cannot enable it, so suggestions
 * never arrive. The script is injected from the browser only.
 */

import {
  ADDRESS_NOT_FOUND,
  GOOGLE_MAP_LIBRARIES,
  HIGH_ACCURACY_GEOLOCATION,
  MAPS_AUTH_FAILED,
  MAPS_LOAD_FAILED,
  MAPS_NOT_CONFIGURED,
  PLACE_DETAIL_FIELDS,
  STREET_LEVEL_ZOOM,
  GeocodeError,
  acceptNigerianPlace,
  buildAutocompleteRequest,
  buildGeocodeRequest,
  buildReverseGeocodeRequest,
  describeMapsFailure,
  geolocationErrorMessage,
  googleMapsApiKey,
  googleMapsBootstrapParams,
  hasValidCoordinates,
  normalizePlace,
  pickBestGeocode,
  suggestionFromPrediction,
  toGeocodeResult,
  type AddressSuggestion,
  type GeocodeResult,
} from "./location-model.ts";

interface LatLngPoint {
  lat: () => number;
  lng: () => number;
}

export type GoogleMapType = "roadmap" | "satellite" | "hybrid";

interface GoogleMapInstance {
  setMapTypeId: (type: GoogleMapType) => void;
  setCenter: (position: { lat: number; lng: number }) => void;
  setZoom: (zoom: number) => void;
  getZoom: () => number | undefined;
  panTo: (position: { lat: number; lng: number }) => void;
  addListener: (event: string, callback: (event?: unknown) => void) => unknown;
}

interface GoogleMarkerInstance {
  setMap: (map: GoogleMapInstance | null) => void;
  setPosition: (position: { lat: number; lng: number }) => void;
  addListener: (event: string, callback: () => void) => unknown;
  getPosition: () => LatLngPoint | null;
}

interface GooglePlace {
  location?: unknown;
  formattedAddress?: string;
  id?: string;
  addressComponents?: unknown;
  fetchFields: (request: { fields: string[] }) => Promise<unknown>;
}

interface GooglePrediction {
  placeId?: string;
  text?: unknown;
  toPlace?: () => GooglePlace;
}

interface GoogleSuggestion {
  placePrediction?: GooglePrediction | null;
}

interface GoogleGeocoder {
  geocode: (
    request: Record<string, unknown>,
    callback: (results: unknown[] | null, status: string) => void,
  ) => void;
}

interface GoogleMapsNamespace {
  importLibrary?: (name: string) => Promise<Record<string, unknown>>;
  __ib__?: () => void;
  Map?: new (element: HTMLElement, options: Record<string, unknown>) => GoogleMapInstance;
  Marker?: new (options: Record<string, unknown>) => GoogleMarkerInstance;
  Geocoder?: new () => GoogleGeocoder;
  event?: { clearInstanceListeners: (instance: unknown) => void };
  places?: {
    AutocompleteSuggestion?: {
      fetchAutocompleteSuggestions: (
        request: Record<string, unknown>,
      ) => Promise<{ suggestions?: GoogleSuggestion[] }>;
    };
    AutocompleteSessionToken?: new () => object;
    Place?: new (options: { id: string }) => GooglePlace;
  };
}

interface GoogleWindow extends Window {
  google?: { maps?: GoogleMapsNamespace };
  gm_authFailure?: () => void;
}

export interface GoogleMapHandle {
  setMapType: (type: GoogleMapType) => void;
  setPin: (latitude: number, longitude: number) => void;
  /** Centres on the pin and zooms to street level. */
  focusPin: (latitude: number, longitude: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  dispose: () => void;
}

export interface CreateGoogleMapOptions {
  zoom?: number;
  draggable?: boolean;
  gestureHandling?: "greedy" | "cooperative" | "none" | "auto";
}

const failureListeners = new Set<(message: string) => void>();

export function subscribeGoogleMapsFailure(listener: (message: string) => void): () => void {
  failureListeners.add(listener);
  return () => failureListeners.delete(listener);
}

function emitFailure(message: string) {
  for (const listener of failureListeners) listener(message);
}

type MapsLibrary = (typeof GOOGLE_MAP_LIBRARIES)[number];
const libraryPromises = new Map<MapsLibrary, Promise<GoogleMapsNamespace>>();
let sessionToken: object | null = null;
let placeResolvers = new Map<string, () => GooglePlace>();

function requireBrowser(): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new GeocodeError("Google Maps can only load in the browser.");
  }
}

function installAuthHook(): void {
  const host = window as GoogleWindow;
  host.gm_authFailure = () => emitFailure(MAPS_AUTH_FAILED);
}

/**
 * Official dynamic-import bootstrap. The script URL is built on a microtask
 * so every `importLibrary` call in the same turn is included, with
 * `v=weekly` and `loading=async`.
 */
function installBootstrap(key: string): void {
  const host = window as GoogleWindow;
  const google = (host.google ??= {});
  const maps = (google.maps ??= {});
  if (typeof maps.importLibrary === "function") return;

  const requested = new Set<string>();
  let loader: Promise<void> | null = null;

  const loadScript = () => {
    if (loader) return loader;
    loader = new Promise<void>((resolve, reject) => {
      queueMicrotask(() => {
        const params = googleMapsBootstrapParams(key, [...requested]);
        const script = document.createElement("script");
        script.id = "fanecto-google-maps";
        script.async = true;
        script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
        maps.__ib__ = () => resolve();
        script.onerror = () => {
          loader = null;
          script.remove();
          reject(new GeocodeError(MAPS_LOAD_FAILED));
        };
        document.head.appendChild(script);
      });
    });
    return loader;
  };

  const bootstrap = (name: string) => {
    requested.add(name);
    return loadScript().then(() => {
      const real = (window as GoogleWindow).google?.maps?.importLibrary;
      if (!real || real === bootstrap) {
        throw new GeocodeError(MAPS_LOAD_FAILED);
      }
      return real(name);
    });
  };

  maps.importLibrary = bootstrap;
}

/** Load each library independently; unavailable Places or geocoding must not disable maps. */
export async function loadGoogleMaps(library: MapsLibrary = "maps"): Promise<GoogleMapsNamespace> {
  requireBrowser();
  const key = googleMapsApiKey();
  if (!key) throw new GeocodeError(MAPS_NOT_CONFIGURED);
  const existing = libraryPromises.get(library);
  if (existing) return existing;
  const pending = (async () => {
    installAuthHook();
    installBootstrap(key);
    const maps = (window as GoogleWindow).google?.maps;
    if (!maps?.importLibrary) throw new GeocodeError(MAPS_LOAD_FAILED);
    await maps.importLibrary(library);
    const loaded = (window as GoogleWindow).google?.maps;
    if (!loaded || (library === "maps" && (!loaded.Map || !loaded.Marker))) {
      throw new GeocodeError(MAPS_LOAD_FAILED);
    }
    return loaded;
  })().catch((error: unknown) => {
    libraryPromises.delete(library);
    const wrapped = new GeocodeError(describeMapsFailure(error, library));
    // Address service failures are local to their request, not map failures.
    if (library === "maps") emitFailure(wrapped.message);
    throw wrapped;
  });
  libraryPromises.set(library, pending);
  return pending;
}

function currentSessionToken(maps: GoogleMapsNamespace): object | undefined {
  const Token = maps.places?.AutocompleteSessionToken;
  if (!Token) return undefined;
  if (!sessionToken) sessionToken = new Token();
  return sessionToken;
}

function endSession(): void {
  sessionToken = null;
}

function placeFromRaw(raw: unknown): GeocodeResult {
  const normalized = normalizePlace(raw);
  if (!normalized || !acceptNigerianPlace(normalized)) throw new GeocodeError(ADDRESS_NOT_FOUND);
  return toGeocodeResult(normalized);
}

export async function getAddressSuggestions(input: string): Promise<AddressSuggestion[]> {
  const request = buildAutocompleteRequest(input);
  if (!request) return [];
  const maps = await loadGoogleMaps("places");
  const fetchSuggestions = maps.places?.AutocompleteSuggestion?.fetchAutocompleteSuggestions;
  if (!fetchSuggestions) throw new GeocodeError(describeMapsFailure("REQUEST_DENIED", "places"));
  try {
    const { suggestions } = await fetchSuggestions({
      ...request,
      sessionToken: currentSessionToken(maps),
    });
    const resolvers = new Map<string, () => GooglePlace>();
    const items: AddressSuggestion[] = [];
    for (const suggestion of suggestions ?? []) {
      const prediction = suggestion.placePrediction;
      const parsed = suggestionFromPrediction(prediction);
      if (!parsed || !prediction) continue;
      if (typeof prediction.toPlace === "function") {
        const toPlace = prediction.toPlace.bind(prediction);
        resolvers.set(parsed.placeId, () => toPlace());
      }
      items.push(parsed);
    }
    placeResolvers = resolvers;
    return items;
  } catch (error) {
    if (error instanceof GeocodeError) throw error;
    throw new GeocodeError(describeMapsFailure(error, "places"));
  }
}

export async function getPlaceDetails(placeId: string): Promise<GeocodeResult> {
  const maps = await loadGoogleMaps("places");
  const resolve = placeResolvers.get(placeId);
  let place: GooglePlace | null = null;
  if (resolve) place = resolve();
  else if (maps.places?.Place) place = new maps.places.Place({ id: placeId });
  if (!place) throw new GeocodeError(describeMapsFailure("REQUEST_DENIED", "places"));
  try {
    await place.fetchFields({ fields: [...PLACE_DETAIL_FIELDS] });
  } catch (error) {
    throw new GeocodeError(describeMapsFailure(error, "places"));
  } finally {
    endSession();
  }
  const result = placeFromRaw(place);
  // The suggestion the landlord picked is the id we store, even if the
  // details record phrases it differently.
  result.placeId = placeId || result.placeId;
  return result;
}

function geocode(geocoder: GoogleGeocoder, request: Record<string, unknown>): Promise<unknown[]> {
  return new Promise((resolve, reject) => {
    geocoder.geocode(request, (results, status) => {
      if (status === "OK") resolve(results ?? []);
      else if (status === "ZERO_RESULTS") resolve([]);
      else reject(new GeocodeError(describeMapsFailure(status, "geocoding")));
    });
  });
}

export async function geocodeAddress(query: string, signal?: AbortSignal): Promise<GeocodeResult> {
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const request = buildGeocodeRequest(query);
  if (!request) throw new GeocodeError("Enter the full address of the property.");
  const maps = await loadGoogleMaps("geocoding");
  if (!maps.Geocoder) throw new GeocodeError(describeMapsFailure("REQUEST_DENIED", "geocoding"));
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const results = await geocode(new maps.Geocoder(), request);
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const best = pickBestGeocode(results.map((item) => normalizePlace(item)).filter((item) => item !== null));
  if (!best) throw new GeocodeError(ADDRESS_NOT_FOUND);
  return toGeocodeResult(best);
}

export async function reverseGeocode(latitude: number, longitude: number): Promise<GeocodeResult | null> {
  if (!hasValidCoordinates(latitude, longitude)) return null;
  if (!googleMapsApiKey()) return null;
  try {
    const maps = await loadGoogleMaps("geocoding");
    if (!maps.Geocoder) throw new GeocodeError(describeMapsFailure("REQUEST_DENIED", "geocoding"));
    const results = await geocode(new maps.Geocoder(), buildReverseGeocodeRequest(latitude, longitude));
    const best = pickBestGeocode(results.map((item) => normalizePlace(item)).filter((item) => item !== null));
    return best ? toGeocodeResult(best) : null;
  } catch (error) {
    if (error instanceof GeocodeError && error.message !== ADDRESS_NOT_FOUND) throw error;
    return null;
  }
}

export function readCurrentPosition(): Promise<{ latitude: number; longitude: number; accuracy: number }> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.reject(new GeocodeError(geolocationErrorMessage(undefined)));
  }
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => reject(new GeocodeError(geolocationErrorMessage(error.code))),
      HIGH_ACCURACY_GEOLOCATION,
    );
  });
}

export async function createGoogleMap(
  container: HTMLElement,
  latitude: number,
  longitude: number,
  onMove?: (latitude: number, longitude: number) => void,
  options: CreateGoogleMapOptions = {},
): Promise<GoogleMapHandle | null> {
  if (!googleMapsApiKey()) return null;
  const maps = await loadGoogleMaps();
  if (!maps.Map || !maps.Marker) throw new GeocodeError(MAPS_LOAD_FAILED);

  let zoom = options.zoom ?? STREET_LEVEL_ZOOM;
  const draggable = options.draggable !== false && Boolean(onMove);
  const map = new maps.Map(container, {
    center: { lat: latitude, lng: longitude },
    zoom,
    // Shared Fanecto controls switch the existing map instance in place.
    mapTypeId: "roadmap",
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    clickableIcons: false,
    gestureHandling: options.gestureHandling ?? "greedy",
  });

  let marker: GoogleMarkerInstance | null = null;

  const ensureMarker = (position: { lat: number; lng: number }) => {
    if (!marker) {
      marker = new maps.Marker!({
        map,
        position,
        draggable,
        title: draggable ? "Drag to move the property pin" : "Property location",
      });
      if (draggable && onMove) {
        marker.addListener("dragend", () => {
          const point = marker?.getPosition();
          if (point) onMove(point.lat(), point.lng());
        });
      }
    } else {
      marker.setPosition(position);
    }
  };

  const setPin = (lat: number, lng: number) => {
    ensureMarker({ lat, lng });
  };

  const focusPin = (lat: number, lng: number) => {
    const position = { lat, lng };
    ensureMarker(position);
    zoom = STREET_LEVEL_ZOOM;
    map.setZoom(STREET_LEVEL_ZOOM);
    map.setCenter(position);
  };

  setPin(latitude, longitude);

  if (onMove) {
    map.addListener("click", (event: unknown) => {
      const latLng = (event as { latLng?: LatLngPoint } | undefined)?.latLng;
      if (!latLng) return;
      const lat = latLng.lat();
      const lng = latLng.lng();
      setPin(lat, lng);
      onMove(lat, lng);
    });
  }

  const currentZoom = () => {
    const value = map.getZoom();
    return typeof value === "number" && Number.isFinite(value) ? value : zoom;
  };

  return {
    setMapType: (type) => map.setMapTypeId(type),
    setPin,
    focusPin,
    zoomIn: () => {
      zoom = currentZoom() + 1;
      map.setZoom(zoom);
    },
    zoomOut: () => {
      zoom = Math.max(1, currentZoom() - 1);
      map.setZoom(zoom);
    },
    dispose: () => {
      maps.event?.clearInstanceListeners(map);
      if (marker) {
        maps.event?.clearInstanceListeners(marker);
        marker.setMap(null);
      }
    },
  };
}
