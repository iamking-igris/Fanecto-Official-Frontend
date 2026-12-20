/**
 * Address → pin helpers for the listing Location step and the property page.
 * Pure rules live in `location-model.ts`. The Maps script is loaded only from
 * `google-maps.ts`, and only in the browser.
 */

export {
  ADDRESS_NOT_FOUND,
  FALLBACK_CENTER,
  GOOGLE_MAP_LIBRARIES,
  HIGH_ACCURACY_GEOLOCATION,
  LOCATION_FIELD_LIMITS,
  MAPS_AUTH_FAILED,
  MAPS_LOAD_FAILED,
  MAPS_NOT_CONFIGURED,
  MIN_SUGGESTION_CHARS,
  NG_BOUNDS,
  OUTSIDE_NIGERIA_HERE,
  OUTSIDE_NIGERIA_PIN,
  OVERVIEW_ZOOM,
  PLACE_DETAIL_FIELDS,
  STREET_LEVEL_ZOOM,
  GeocodeError,
  RequestGate,
  acceptNigerianPlace,
  buildAutocompleteRequest,
  buildGeocodeRequest,
  buildReverseGeocodeRequest,
  clipLocationText,
  clipPlaceId,
  describeMapsFailure,
  geolocationErrorMessage,
  googleMapsApiKey,
  googleMapsBootstrapParams,
  googlePlaceIdAfter,
  hasValidCoordinates,
  isNigeriaCoordinate,
  locationValidationMessage,
  matchesPinnedAddress,
  normalizePlace,
  osmEmbedSrc,
  pickBestGeocode,
  pinAfterManualMove,
  predictionLabel,
  propertyDirectionsUrl,
  readCoordinate,
  readLatLng,
  readText,
  suggestionFromPrediction,
  toGeocodeResult,
} from "./location-model.ts";

export type {
  AddressSuggestion,
  GeocodeResult,
  NormalizedPlace,
  PinUpdate,
  PinnedAddress,
} from "./location-model.ts";

export {
  createGoogleMap,
  geocodeAddress,
  getAddressSuggestions,
  getPlaceDetails,
  loadGoogleMaps,
  readCurrentPosition,
  reverseGeocode,
  subscribeGoogleMapsFailure,
} from "./google-maps.ts";

export type { GoogleMapHandle } from "./google-maps.ts";
