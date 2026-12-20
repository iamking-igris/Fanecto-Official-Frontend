import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  GOOGLE_MAP_LIBRARIES,
  HIGH_ACCURACY_GEOLOCATION,
  PLACE_DETAIL_FIELDS,
  STREET_LEVEL_ZOOM,
  RequestGate,
  acceptNigerianPlace,
  buildAutocompleteRequest,
  buildGeocodeRequest,
  buildReverseGeocodeRequest,
  describeMapsFailure,
  geolocationErrorMessage,
  googleMapsBootstrapParams,
  googlePlaceIdAfter,
  hasValidCoordinates,
  matchesPinnedAddress,
  normalizePlace,
  pickBestGeocode,
  pinAfterManualMove,
  propertyDirectionsUrl,
  suggestionFromPrediction,
} from "./location-model.ts";
import { propertyListGeoParams, propertyLocationPayload, readPropertyLocation } from "../../api/services/property-location.ts";

describe("address suggestions", () => {
  it("sends the typed text unchanged and restricts results to Nigeria", () => {
    const request = buildAutocompleteRequest("12 Allen Avenue, Ikeja");
    assert.ok(request);
    assert.equal(request.input, "12 Allen Avenue, Ikeja");
    assert.deepEqual(request.includedRegionCodes, ["ng"]);
    assert.equal(request.region, "ng");
    assert.equal(JSON.stringify(request).includes("Yaba"), false);
    assert.equal(JSON.stringify(request).includes("types"), false);
    assert.equal("componentRestrictions" in request, false);
  });

  it("does not append the wizard's default city or area", () => {
    const request = buildAutocompleteRequest("University of Ibadan");
    assert.equal(request?.input, "University of Ibadan");
  });

  it("waits for a usable prefix", () => {
    assert.equal(buildAutocompleteRequest("  ab "), null);
  });

  it("reads a Places API (New) prediction", () => {
    assert.deepEqual(
      suggestionFromPrediction({ placeId: "ChIJikeja", text: { text: "Ikeja City Mall, Lagos" } }),
      { placeId: "ChIJikeja", description: "Ikeja City Mall, Lagos" },
    );
  });
});

describe("geocoding", () => {
  it("geocodes the typed address inside Nigeria without extra locality text", () => {
    const request = buildGeocodeRequest(" 12 Allen Avenue, Ikeja ");
    assert.deepEqual(request, {
      address: "12 Allen Avenue, Ikeja",
      componentRestrictions: { country: "NG" },
      region: "NG",
    });
  });

  it("reverse geocodes the pin the user dropped", () => {
    assert.deepEqual(buildReverseGeocodeRequest(6.524379, 3.379206), {
      location: { lat: 6.524379, lng: 3.379206 },
      region: "NG",
    });
  });

  it("reads a new Place location and legacy geocoder geometry", () => {
    const modern = normalizePlace({
      id: "ChIJmodern",
      formattedAddress: "12 Allen Avenue, Ikeja, Lagos, Nigeria",
      location: { lat: () => 6.6018, lng: () => 3.3515 },
      addressComponents: [
        { longText: "Ikeja", shortText: "Ikeja", types: ["locality", "political"] },
        { longText: "Ikeja", shortText: "Ikeja", types: ["administrative_area_level_2", "political"] },
        { longText: "Lagos", shortText: "LA", types: ["administrative_area_level_1", "political"] },
        { longText: "Nigeria", shortText: "NG", types: ["country", "political"] },
      ],
    });
    assert.equal(modern?.latitude, 6.6018);
    assert.equal(modern?.longitude, 3.3515);
    assert.equal(modern?.city, "Ikeja");
    assert.equal(modern?.placeId, "ChIJmodern");
    assert.equal(modern?.countryCode, "NG");

    const legacy = normalizePlace({
      place_id: "ChIJlegacy",
      formatted_address: "Yaba, Lagos, Nigeria",
      geometry: { location: { lat: 6.5095, lng: 3.3712 }, location_type: "APPROXIMATE" },
      address_components: [
        { long_name: "Yaba", short_name: "Yaba", types: ["neighborhood", "political"] },
        { long_name: "Lagos", short_name: "LA", types: ["locality", "political"] },
        { long_name: "Nigeria", short_name: "NG", types: ["country"] },
      ],
      partial_match: true,
      types: ["neighborhood"],
    });
    assert.equal(legacy?.latitude, 6.5095);
    assert.equal(legacy?.area, "Yaba");
    assert.equal(legacy?.city, "Lagos");
    assert.equal(legacy?.partialMatch, true);
  });

  it("prefers a rooftop street result over an approximate centroid", () => {
    const best = pickBestGeocode([
      {
        latitude: 6.45,
        longitude: 3.4,
        formattedAddress: "Lagos, Nigeria",
        countryCode: "NG",
        locationType: "APPROXIMATE",
        types: ["locality"],
      },
      {
        latitude: 6.6018,
        longitude: 3.3515,
        formattedAddress: "12 Allen Avenue, Ikeja, Lagos, Nigeria",
        countryCode: "NG",
        locationType: "ROOFTOP",
        types: ["street_address"],
      },
    ]);
    assert.equal(best?.formattedAddress, "12 Allen Avenue, Ikeja, Lagos, Nigeria");
  });

  it("rejects a place outside Nigeria", () => {
    assert.equal(
      acceptNigerianPlace({
        latitude: 5.6037,
        longitude: -0.187,
        countryCode: "GH",
      }),
      false,
    );
    assert.equal(hasValidCoordinates(6.5244, 3.3792), true);
    assert.equal(hasValidCoordinates(0, 0), false);
  });

  it("keeps a dragged pin where it was dropped and clears the place id", () => {
    const update = pinAfterManualMove(
      { latitude: 6.51, longitude: 3.38 },
      { formattedAddress: "Herbert Macaulay Way, Yaba, Lagos, Nigeria" },
    );
    assert.equal(update.latitude, 6.51);
    assert.equal(update.longitude, 3.38);
    assert.equal(update.formattedAddress, "Herbert Macaulay Way, Yaba, Lagos, Nigeria");
    assert.equal(update.googlePlaceId, null);
    assert.equal(googlePlaceIdAfter("manual", "ChIJold"), null);
    assert.equal(googlePlaceIdAfter("suggestion", "ChIJpicked"), "ChIJpicked");
    assert.equal(pinAfterManualMove({ latitude: 6.51, longitude: 3.38 }, null).formattedAddress, null);
  });
});

describe("maps loader contract", () => {
  it("loads weekly Places and Geocoding libraries asynchronously", () => {
    const params = googleMapsBootstrapParams("test-key");
    assert.equal(params.get("v"), "weekly");
    assert.equal(params.get("loading"), "async");
    assert.equal(params.get("region"), "NG");
    assert.equal(params.get("callback"), "google.maps.__ib__");
    const libraries = params.get("libraries")?.split(",") ?? [];
    for (const name of GOOGLE_MAP_LIBRARIES) assert.equal(libraries.includes(name), true);
    assert.equal(libraries.includes("places"), true);
    assert.equal(libraries.includes("geocoding"), true);
    for (const field of ["id", "location", "formattedAddress", "addressComponents"]) {
      assert.equal(PLACE_DETAIL_FIELDS.includes(field as (typeof PLACE_DETAIL_FIELDS)[number]), true);
    }
    assert.equal(STREET_LEVEL_ZOOM >= 16, true);
  });

  it("keeps satellite maps and pins working even when address services are denied", async () => {
    const options: Record<string, unknown>[] = [];
    const markers: Record<string, unknown>[] = [];
    const mapTypes: string[] = [];
    const moves: string[] = [];
    const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
    const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, "document");
    const previousKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
    class MapStub {
      constructor(_element: HTMLElement, config: Record<string, unknown>) {
        options.push(config);
      }
      addListener() {}
      setMapTypeId(type: string) { mapTypes.push(type); }
      setCenter() { moves.push("center"); }
      setZoom() { moves.push("zoom"); }
    }
    class MarkerStub {
      constructor(config: Record<string, unknown>) {
        markers.push(config);
      }
      addListener() {}
      setMap() {}
      setPosition() { moves.push("marker"); }
    }
    process.env.VITE_GOOGLE_MAPS_API_KEY = "test-key";
    Object.defineProperty(globalThis, "document", { configurable: true, value: {} });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        google: {
          maps: {
            Map: MapStub,
            Marker: MarkerStub,
            Geocoder: class {
              geocode(_request: unknown, callback: (results: null, status: string) => void) {
                callback(null, "REQUEST_DENIED");
              }
            },
            importLibrary: async (name: string) => {
              if (name === "places") throw new Error("PERMISSION_DENIED");
              return {};
            },
          },
        },
      },
    });
    try {
      const { createGoogleMap, getAddressSuggestions, geocodeAddress, reverseGeocode, subscribeGoogleMapsFailure } =
        await import("./google-maps.ts");
      const failures: string[] = [];
      const unsubscribe = subscribeGoogleMapsFailure((message) => failures.push(message));
      await assert.rejects(getAddressSuggestions("Kwara State University"), /Address suggestions/);
      await assert.rejects(geocodeAddress("Kwara State University"), /Address lookup/);
      const pin = { lat: 6.5095, lng: 3.3712 };
      const container = {} as HTMLElement;
      const editable = await createGoogleMap(container, pin.lat, pin.lng, () => {});
      const readOnly = await createGoogleMap(container, pin.lat, pin.lng);
      assert.ok(editable && readOnly);
      for (const config of options) {
        assert.equal(config.mapTypeId, "roadmap");
        assert.equal(config.mapTypeControl, false);
        assert.deepEqual(config.center, pin);
      }
      editable.setMapType("hybrid");
      editable.setMapType("satellite");
      editable.setMapType("roadmap");
      readOnly.setMapType("hybrid");
      readOnly.setMapType("roadmap");
      assert.deepEqual(mapTypes, ["hybrid", "satellite", "roadmap", "hybrid", "roadmap"]);
      assert.deepEqual(moves, [], "switching views must not move the pin, centre or zoom");
      assert.equal(options.length, 2);
      assert.deepEqual(markers.map((marker) => marker.position), [pin, pin]);
      assert.deepEqual(markers.map((marker) => marker.draggable), [true, false]);
      await assert.rejects(reverseGeocode(pin.lat, pin.lng), /Address lookup/);
      assert.deepEqual(failures, []);
      unsubscribe();
      editable.dispose();
      readOnly.dispose();
    } finally {
      if (windowDescriptor) Object.defineProperty(globalThis, "window", windowDescriptor);
      else Reflect.deleteProperty(globalThis, "window");
      if (documentDescriptor) Object.defineProperty(globalThis, "document", documentDescriptor);
      else Reflect.deleteProperty(globalThis, "document");
      if (previousKey === undefined) delete process.env.VITE_GOOGLE_MAPS_API_KEY;
      else process.env.VITE_GOOGLE_MAPS_API_KEY = previousKey;
    }
  });

  it("asks the browser for a fresh high-accuracy fix", () => {
    assert.equal(HIGH_ACCURACY_GEOLOCATION.enableHighAccuracy, true);
    assert.equal(HIGH_ACCURACY_GEOLOCATION.maximumAge, 0);
    assert.equal(geolocationErrorMessage(1).includes("permission"), true);
  });

  it("does not repeat an API key from a maps error", () => {
    const message = describeMapsFailure(new Error("InvalidKeyMapError AIzaSySECRET"));
    assert.equal(message.includes("AIza"), false);
  });

  it("ignores an older suggestion response", () => {
    const gate = new RequestGate();
    const first = gate.next();
    const second = gate.next();
    assert.equal(gate.isCurrent(first), false);
    assert.equal(gate.isCurrent(second), true);
  });

  it("opens the saved coordinates without embedding an API key", () => {
    const url = propertyDirectionsUrl(6.5095, 3.3712);
    assert.equal(url.includes("key="), false);
    assert.equal(url.includes("output=embed"), false);
    assert.equal(url.includes("6.509500"), true);
    assert.equal(url.includes("3.371200"), true);
  });
});

describe("property location payload", () => {
  it("sends city, the canonical address, and the suggestion id separately from the typed address", () => {
    const payload = propertyLocationPayload({
      city: "Abuja",
      state: "FCT",
      area: "Garki",
      addressHint: "near the blue gate",
      formattedAddress: "Garki, Abuja, Federal Capital Territory, Nigeria",
      googlePlaceId: "ChIJgarki",
      latitude: 9.0579,
      longitude: 7.4951,
    });
    assert.equal(payload.city, "Abuja");
    assert.equal(payload.state, "FCT");
    assert.equal(payload.area, "Garki");
    assert.equal(payload.address_line, "near the blue gate");
    assert.equal(payload.formatted_address, "Garki, Abuja, Federal Capital Territory, Nigeria");
    assert.notEqual(payload.formatted_address, payload.address_line);
    assert.equal(payload.google_place_id, "ChIJgarki");
    assert.equal(payload.latitude, 9.0579);
    assert.equal(payload.longitude, 7.4951);
    assert.equal("distance_km" in payload, false);
    assert.equal("locationConfirmed" in payload, false);
  });

  it("omits a partial coordinate pair and blank text", () => {
    const payload = propertyLocationPayload({
      city: "   ",
      addressHint: "",
      formattedAddress: "   ",
      googlePlaceId: "",
      latitude: 6.5,
      longitude: null,
    });
    assert.equal("latitude" in payload, false);
    assert.equal("longitude" in payload, false);
    assert.equal("city" in payload, false);
    assert.equal("formatted_address" in payload, false);
    assert.equal("google_place_id" in payload, false);
  });

  it("drops a place id that would not fit the column", () => {
    const payload = propertyLocationPayload({
      googlePlaceId: "p".repeat(513),
      formattedAddress: "x".repeat(600),
      city: "c".repeat(200),
      latitude: "6.5243791",
      longitude: "3.3792057",
    });
    assert.equal(payload.google_place_id, undefined);
    assert.equal(payload.formatted_address?.length, 500);
    assert.equal(payload.city?.length, 128);
    assert.equal(payload.latitude, 6.5243791);
    assert.equal(payload.longitude, 3.3792057);
  });

  it("reads new fields and tolerates them being absent", () => {
    const legacy = readPropertyLocation({
      state: "Lagos",
      area: "Yaba",
      address_line: "Herbert Macaulay",
      latitude: null,
      longitude: null,
    });
    assert.equal(legacy.city, "Lagos");
    assert.equal(legacy.formattedAddress, undefined);
    assert.equal(legacy.googlePlaceId, undefined);
    assert.equal(legacy.latitude, undefined);
    assert.equal(legacy.distanceKm, undefined);

    const current = readPropertyLocation({
      state: "FCT",
      city: "Abuja",
      area: "Garki",
      address_line: "near the gate",
      formattedAddress: "Garki, Abuja, Nigeria",
      googlePlaceId: "ChIJcamel",
      latitude: "9.0579",
      longitude: 7.4951,
      distance_km: 1.234,
    });
    assert.equal(current.city, "Abuja");
    assert.equal(current.state, "FCT");
    assert.equal(current.formattedAddress, "Garki, Abuja, Nigeria");
    assert.equal(current.googlePlaceId, "ChIJcamel");
    assert.equal(current.latitude, 9.0579);
    assert.equal(current.longitude, 7.4951);
    assert.equal(current.distanceKm, 1.234);
  });

  it("requires a complete box or a complete radius", () => {
    assert.deepEqual(propertyListGeoParams({}), {});
    assert.deepEqual(
      propertyListGeoParams({ min_lat: 6.4, max_lat: 6.6, min_lng: 3.3, max_lng: 3.5 }),
      { min_lat: 6.4, max_lat: 6.6, min_lng: 3.3, max_lng: 3.5 },
    );
    assert.deepEqual(propertyListGeoParams({ lat: 6.5, lng: 3.4, radius_km: 5 }), {
      lat: 6.5,
      lng: 3.4,
      radius_km: 5,
    });
    assert.throws(() => propertyListGeoParams({ min_lat: 6.4 }), /together/);
    assert.throws(() => propertyListGeoParams({ lat: 6.5, lng: 3.4 }), /together/);
  });
});


describe("reuse an existing address pin", () => {
  const pin = { address: "Kwara State University, Kwara", latitude: 8.711, longitude: 4.477 };

  it("reuses the same address and coordinates, ignoring case and spacing", () => {
    assert.equal(matchesPinnedAddress(pin, "  KWARA State  University, Kwara ", pin.latitude, pin.longitude), true);
  });

  it("requires a fresh lookup for a changed address or different coordinates", () => {
    assert.equal(matchesPinnedAddress(pin, "University of Lagos", pin.latitude, pin.longitude), false);
    assert.equal(matchesPinnedAddress(pin, pin.address, pin.latitude + 0.001, pin.longitude), false);
  });

  it("never treats absent or invalid pins as resolved", () => {
    assert.equal(matchesPinnedAddress(null, pin.address, pin.latitude, pin.longitude), false);
    assert.equal(matchesPinnedAddress(pin, pin.address, undefined, undefined), false);
    assert.equal(matchesPinnedAddress(pin, pin.address, 0, 0), false);
    assert.equal(matchesPinnedAddress(pin, "", pin.latitude, pin.longitude), false);
  });
});
