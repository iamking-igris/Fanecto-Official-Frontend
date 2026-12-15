//#region node_modules/.nitro/vite/services/ssr/assets/location-CkOnKebV.js
/** User-facing geocoder failure. `message` is safe to render verbatim. */
var GeocodeError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "GeocodeError";
	}
};
/** Result copy used when every provider answers but nothing matches. */
var ADDRESS_NOT_FOUND = "We couldn't find that place in Nigeria. Add city/area or move the pin on the map.";
var GOOGLE_MAPS_KEY = "".trim() ?? "";
/**
* A listing pin is usable only when both values are real, in-range numbers.
* `0,0` is rejected — it is the classic "no coordinate" sentinel, and no
* property in this marketplace sits in the Gulf of Guinea.
*/
function hasValidCoordinates(latitude, longitude) {
	if (typeof latitude !== "number" || typeof longitude !== "number") return false;
	if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
	if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return false;
	if (latitude === 0 && longitude === 0) return false;
	return isNigeriaCoordinate(latitude, longitude);
}
var FALLBACK_CENTER = {
	latitude: 9.082,
	longitude: 8.6753
};
var NG_BOUNDS = {
	south: 4,
	north: 13.9,
	west: 2.5,
	east: 14.8
};
function isNigeriaCoordinate(latitude, longitude) {
	return Number.isFinite(latitude) && Number.isFinite(longitude) && latitude >= NG_BOUNDS.south && latitude <= NG_BOUNDS.north && longitude >= NG_BOUNDS.west && longitude <= NG_BOUNDS.east;
}
/**
* The gate the Location step's Continue button and the Publish button share.
* Returns `null` when the location is complete, otherwise the message to show.
*/
function locationValidationMessage(input) {
	if (!input.addressText) return "Enter the property address.";
	if (!input.pinReady) return "Select a Nigerian location from suggestions or set the pin on the map.";
	if (!input.confirmed) return "Confirm the map pin before continuing.";
	return null;
}
function googleMapsApiKey() {
	return GOOGLE_MAPS_KEY;
}
var googleMapsPromise = null;
async function loadGoogleMaps() {
	if (!GOOGLE_MAPS_KEY) return null;
	if (googleMapsPromise) return googleMapsPromise;
	googleMapsPromise = new Promise((resolve, reject) => {
		if (window.google?.maps) {
			resolve(window.google);
			return;
		}
		const scriptId = "fanecto-google-maps";
		if (document.getElementById(scriptId)) {
			const maxAttempts = 100;
			let attempts = 0;
			const wait = window.setInterval(() => {
				attempts += 1;
				const google = window.google;
				if (google?.maps) {
					window.clearInterval(wait);
					resolve(google);
				} else if (attempts >= maxAttempts) {
					window.clearInterval(wait);
					reject(/* @__PURE__ */ new Error("Google Maps did not load."));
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
			const google = window.google;
			if (google?.maps) resolve(google);
			else reject(/* @__PURE__ */ new Error("Google Maps did not initialise."));
		};
		script.onerror = () => reject(/* @__PURE__ */ new Error("Google Maps could not load. Check the key, referrer restriction and network."));
		document.head.appendChild(script);
	}).catch((error) => {
		googleMapsPromise = null;
		throw error;
	});
	return googleMapsPromise;
}
function componentValue(components, types) {
	for (const type of types) {
		const component = components?.find((item) => item.types?.includes(type));
		if (component?.long_name) return component.long_name;
	}
}
function placeFields(place) {
	const components = place.address_components;
	const country = components?.find((item) => item.types?.includes("country"))?.short_name;
	if (country && country !== "NG") throw new GeocodeError(ADDRESS_NOT_FOUND);
	const city = componentValue(components, ["locality", "administrative_area_level_2"]);
	const area = componentValue(components, [
		"sublocality_level_1",
		"neighborhood",
		"sublocality"
	]);
	return {
		label: place.formatted_address || "Confirmed Nigerian location",
		formattedAddress: place.formatted_address,
		city,
		area
	};
}
async function getAddressSuggestions(input, city = "", area = "") {
	const google = await loadGoogleMaps();
	if (!google) throw new GeocodeError("Google Maps is not configured. Set VITE_GOOGLE_MAPS_API_KEY to enable address search.");
	const trimmed = input.trim();
	if (!trimmed) return [];
	const composed = [
		trimmed,
		area.trim(),
		city.trim(),
		"Nigeria"
	].filter((part, index, all) => part && all.indexOf(part) === index).join(", ");
	const service = new google.maps.places.AutocompleteService();
	return new Promise((resolve, reject) => {
		service.getPlacePredictions({
			input: composed,
			componentRestrictions: { country: "ng" },
			types: ["geocode", "establishment"]
		}, (predictions, status) => {
			if (status === "OK" && predictions) resolve(predictions.filter((item) => item.place_id && item.description).map((item) => ({
				placeId: item.place_id,
				description: item.description
			})));
			else if (status === "ZERO_RESULTS") resolve([]);
			else if (status === "OVER_QUERY_LIMIT" || status === "REQUEST_DENIED") reject(new GeocodeError("Google address search is unavailable. Check the API key and billing/quota."));
			else resolve([]);
		});
	});
}
async function getPlaceDetails(placeId) {
	const google = await loadGoogleMaps();
	if (!google) return null;
	const service = new google.maps.places.PlacesService(document.createElement("div"));
	return new Promise((resolve, reject) => {
		service.getDetails({
			placeId,
			fields: [
				"geometry",
				"formatted_address",
				"address_components"
			]
		}, (place, status) => {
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
				resolve({
					latitude,
					longitude,
					...placeFields(place)
				});
			} catch (error) {
				reject(error instanceof GeocodeError ? error : new GeocodeError(ADDRESS_NOT_FOUND));
			}
		});
	});
}
async function geocodeAddress(query, city = "", area = "", signal) {
	if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
	const google = await loadGoogleMaps();
	if (!google) throw new GeocodeError("Google Maps is not configured. Set VITE_GOOGLE_MAPS_API_KEY to enable address search.");
	const trimmed = query.trim();
	if (!trimmed) throw new GeocodeError("Enter the full address of the property.");
	const composed = [
		trimmed,
		area.trim(),
		city.trim(),
		"Nigeria"
	].filter((part, index, all) => part && all.indexOf(part) === index).join(", ");
	const geocoder = new google.maps.Geocoder();
	return new Promise((resolve, reject) => {
		geocoder.geocode({
			address: composed,
			componentRestrictions: { country: "NG" },
			region: "NG"
		}, (results, status) => {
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
					resolve({
						latitude,
						longitude,
						...placeFields(result)
					});
					return;
				} catch (error) {
					reject(error);
					return;
				}
			}
			reject(new GeocodeError(ADDRESS_NOT_FOUND));
		});
	});
}
async function reverseGeocode(latitude, longitude) {
	if (!hasValidCoordinates(latitude, longitude)) return null;
	try {
		const google = await loadGoogleMaps();
		if (!google) return null;
		const geocoder = new google.maps.Geocoder();
		return await new Promise((resolve) => {
			geocoder.geocode({
				location: {
					lat: latitude,
					lng: longitude
				},
				region: "NG"
			}, (results, status) => {
				if (status !== "OK" || !results?.length) {
					resolve(null);
					return;
				}
				resolve(results[0].formatted_address || null);
			});
		});
	} catch {
		return null;
	}
}
async function createGoogleMap(container, latitude, longitude, onMove) {
	const google = await loadGoogleMaps();
	if (!google) return null;
	let marker = null;
	const map = new google.maps.Map(container, {
		center: {
			lat: latitude,
			lng: longitude
		},
		zoom: 16,
		mapTypeControl: false,
		streetViewControl: false,
		fullscreenControl: false,
		gestureHandling: "greedy"
	});
	const setPin = (lat, lng) => {
		const position = {
			lat,
			lng
		};
		if (!marker) {
			marker = new google.maps.Marker({
				map,
				position,
				draggable: true,
				title: "Drag to move the property pin"
			});
			marker.addListener("dragend", () => {
				const point = marker?.getPosition();
				if (point) onMove(point.lat(), point.lng());
			});
		} else marker.setPosition(position);
		map.panTo(position);
	};
	setPin(latitude, longitude);
	map.addListener("click", (event) => {
		const latLng = event.latLng;
		if (latLng) onMove(latLng.lat(), latLng.lng());
	});
	return {
		setPin,
		zoomIn: () => map.setZoom(Number(map.getZoom?.() ?? 16) + 1),
		zoomOut: () => map.setZoom(Math.max(1, Number(map.getZoom?.() ?? 16) - 1)),
		dispose: () => {
			google.maps.event.clearInstanceListeners(map);
			if (marker) {
				google.maps.event.clearInstanceListeners(marker);
				marker.setMap(null);
			}
		}
	};
}
//#endregion
export { geocodeAddress as a, googleMapsApiKey as c, locationValidationMessage as d, reverseGeocode as f, createGoogleMap as i, hasValidCoordinates as l, FALLBACK_CENTER as n, getAddressSuggestions as o, GeocodeError as r, getPlaceDetails as s, ADDRESS_NOT_FOUND as t, isNigeriaCoordinate as u };
