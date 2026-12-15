import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, r as PROPERTY_TYPES, t as AMENITIES } from "./store-OgMMsW-e.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { C as Move, J as Check, O as MapPin, a as TriangleAlert, b as Pencil, g as Search, v as Plus, w as Minus } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as Textarea } from "./textarea-B7oj93kz.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as Checkbox } from "./checkbox-BxvA-7F0.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-tmMPJhlR.mjs";
import { a as geocodeAddress, c as googleMapsApiKey, d as locationValidationMessage, f as reverseGeocode, i as createGoogleMap, l as hasValidCoordinates, n as FALLBACK_CENTER, o as getAddressSuggestions, r as GeocodeError, s as getPlaceDetails, t as ADDRESS_NOT_FOUND, u as isNigeriaCoordinate } from "./location-CkOnKebV.mjs";
import { n as ProgressIndicator, t as Progress$1 } from "../_libs/radix-ui__react-progress.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/listing-wizard-BNgp6N5C.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Teardrop pin drawn inline so no icon assets have to be bundled. */
var PIN_HTML = "<svg width=\"30\" height=\"42\" viewBox=\"0 0 30 42\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><path d=\"M15 0C6.716 0 0 6.716 0 15c0 10.5 15 27 15 27s15-16.5 15-27C30 6.716 23.284 0 15 0z\" fill=\"#a1112b\" stroke=\"#151515\" stroke-width=\"1.5\"/><circle cx=\"15\" cy=\"15\" r=\"5.5\" fill=\"#fffdf9\"/></svg>";
var CONTAINER_CLASS = "h-64 w-full overflow-hidden rounded-xl border border-border bg-muted sm:h-72";
var OVERLAY_CLASS = "absolute inset-0 z-[1000] flex flex-col items-center justify-center gap-2 bg-card/90 px-4 text-center text-sm";
var CONTROL_CLASS = "z-[1000] flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-secondary";
var MAP_ATTRIBUTION = "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors";
var MAP_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
/**
* Address → map → confirm pin.
*
* The landlord types a full address, searches, gets a suggested pin, then
* either accepts it ("Use this pin") or moves it (drag the pin / tap the map).
* Coordinates only ever come from the geocoder or from an explicit pin move,
* and the location is never valid until the landlord confirms it.
*/
function LocationPicker({ address, onAddressChange, latitude, longitude, confirmed, onPinChange, onConfirm, error, city, area, onLocationFieldsChange }) {
	const addressRef = (0, import_react.useRef)(null);
	const containerRef = (0, import_react.useRef)(null);
	const leafletRef = (0, import_react.useRef)(null);
	const mapRef = (0, import_react.useRef)(null);
	const tilesRef = (0, import_react.useRef)(null);
	const markerRef = (0, import_react.useRef)(null);
	const abortRef = (0, import_react.useRef)(null);
	/** Set when a fresh geocode wants the map to fly to the new pin. */
	const flyRef = (0, import_react.useRef)(null);
	/** Latest props, read by the imperative map handlers. */
	const pinChangeRef = (0, import_react.useRef)(onPinChange);
	pinChangeRef.current = onPinChange;
	const latRef = (0, import_react.useRef)(latitude);
	const lngRef = (0, import_react.useRef)(longitude);
	latRef.current = latitude;
	lngRef.current = longitude;
	const hasPin = hasValidCoordinates(latitude, longitude);
	const [mapVisible, setMapVisible] = (0, import_react.useState)(hasPin);
	const [mapReady, setMapReady] = (0, import_react.useState)(false);
	const [tileError, setTileError] = (0, import_react.useState)(false);
	const [searching, setSearching] = (0, import_react.useState)(false);
	const [searchError, setSearchError] = (0, import_react.useState)(null);
	const [moveHint, setMoveHint] = (0, import_react.useState)(false);
	const [placeLabel, setPlaceLabel] = (0, import_react.useState)(null);
	const [suggestions, setSuggestions] = (0, import_react.useState)([]);
	const [suggestionsOpen, setSuggestionsOpen] = (0, import_react.useState)(false);
	const [suggestionsLoading, setSuggestionsLoading] = (0, import_react.useState)(false);
	const googleMapRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => () => abortRef.current?.abort(), []);
	const handleAddressChange = (0, import_react.useCallback)((value) => {
		abortRef.current?.abort();
		abortRef.current = null;
		setSearching(false);
		setSearchError(null);
		setPlaceLabel(null);
		setMoveHint(false);
		onAddressChange(value);
	}, [onAddressChange]);
	const handlePinMoved = (0, import_react.useCallback)((nextLatitude, nextLongitude) => {
		if (!isNigeriaCoordinate(nextLatitude, nextLongitude)) {
			setSearchError("That result looks outside Nigeria. Please refine the address.");
			return;
		}
		setSearchError(null);
		setMoveHint(false);
		setPlaceLabel(null);
		pinChangeRef.current({
			latitude: nextLatitude,
			longitude: nextLongitude
		});
		reverseGeocode(nextLatitude, nextLongitude).then((label) => setPlaceLabel(label)).catch(() => void 0);
	}, []);
	/** Adds the tile layer (fresh load) with its failure banner wiring. */
	const mountTiles = (0, import_react.useCallback)((map, L) => {
		tilesRef.current?.remove();
		let failures = 0;
		const tiles = L.tileLayer(MAP_TILE_URL, {
			maxZoom: 19,
			attribution: MAP_ATTRIBUTION
		});
		tiles.on("tileerror", () => {
			failures += 1;
			if (failures >= 4) setTileError(true);
		});
		tiles.on("tileload", () => {
			failures = 0;
			setTileError(false);
		});
		tiles.addTo(map);
		tilesRef.current = tiles;
	}, []);
	/** Creates the draggable marker on first use, then keeps it in step. */
	const attachMarker = (0, import_react.useCallback)((animate) => {
		const L = leafletRef.current;
		const map = mapRef.current;
		if (!L || !map) return;
		const nextLatitude = latRef.current;
		const nextLongitude = lngRef.current;
		if (!hasValidCoordinates(nextLatitude, nextLongitude)) return;
		const target = [nextLatitude, nextLongitude];
		if (!markerRef.current) {
			const marker = L.marker(target, {
				draggable: true,
				keyboard: true,
				riseOnHover: true,
				title: "Drag to move the property pin",
				icon: L.divIcon({
					className: "",
					iconSize: [30, 42],
					iconAnchor: [15, 42],
					html: PIN_HTML
				})
			});
			marker.addTo(map);
			marker.on("dragend", () => {
				const point = marker.getLatLng();
				handlePinMoved(point.lat, point.lng);
			});
			markerRef.current = marker;
		} else {
			const current = markerRef.current.getLatLng();
			if (Math.abs(current.lat - target[0]) > 1e-9 || Math.abs(current.lng - target[1]) > 1e-9 || !animate) markerRef.current.setLatLng(target);
		}
		const fly = flyRef.current;
		if (fly && animate) {
			flyRef.current = null;
			map.flyTo([fly.latitude, fly.longitude], Math.max(map.getZoom(), 16), { duration: .6 });
		}
	}, [handlePinMoved]);
	(0, import_react.useEffect)(() => {
		if (!mapVisible) return;
		if (!containerRef.current || mapRef.current || googleMapRef.current) return;
		let disposed = false;
		(async () => {
			const startLatitude = latRef.current;
			const startLongitude = lngRef.current;
			const hasStart = hasValidCoordinates(startLatitude, startLongitude);
			const center = hasStart ? {
				latitude: startLatitude,
				longitude: startLongitude
			} : FALLBACK_CENTER;
			if (googleMapsApiKey()) try {
				const googleHandle = await createGoogleMap(containerRef.current, center.latitude, center.longitude, handlePinMoved);
				if (!disposed && googleHandle) {
					googleMapRef.current = googleHandle;
					setMapReady(true);
					return;
				}
			} catch (caught) {
				if (!disposed) setSearchError(caught instanceof Error ? caught.message : "Google Maps could not load.");
			}
			const mod = await import("../_libs/leaflet.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
			const L = mod.default ?? mod;
			if (disposed || mapRef.current || !containerRef.current) return;
			leafletRef.current = L;
			const map = L.map(containerRef.current, {
				center: [center.latitude, center.longitude],
				zoom: hasStart ? 16 : 5,
				zoomControl: false,
				scrollWheelZoom: false,
				attributionControl: true
			});
			mapRef.current = map;
			mountTiles(map, L);
			map.on("click", (event) => {
				handlePinMoved(event.latlng.lat, event.latlng.lng);
			});
			attachMarker(false);
			flyRef.current = null;
			setMapReady(true);
			requestAnimationFrame(() => {
				if (!disposed) map.invalidateSize();
			});
		})();
		return () => {
			disposed = true;
			setMapReady(false);
			tilesRef.current = null;
			markerRef.current = null;
			leafletRef.current = null;
			mapRef.current?.remove();
			mapRef.current = null;
			googleMapRef.current?.dispose();
			googleMapRef.current = null;
		};
	}, [
		mapVisible,
		attachMarker,
		handlePinMoved,
		mountTiles
	]);
	(0, import_react.useEffect)(() => {
		if (!hasPin || !mapReady) return;
		if (googleMapRef.current) {
			googleMapRef.current.setPin(latitude, longitude);
			return;
		}
		attachMarker(true);
	}, [
		hasPin,
		mapReady,
		latitude,
		longitude,
		attachMarker
	]);
	const runSearch = (0, import_react.useCallback)(async () => {
		const query = address.trim();
		if (!query) {
			setSearchError("Enter the full address of the property.");
			addressRef.current?.focus();
			return;
		}
		abortRef.current?.abort();
		const controller = new AbortController();
		abortRef.current = controller;
		setSearching(true);
		setSearchError(null);
		try {
			const result = await geocodeAddress(query, city, area, controller.signal);
			flyRef.current = {
				latitude: result.latitude,
				longitude: result.longitude
			};
			setMapVisible(true);
			setMoveHint(false);
			setPlaceLabel(result.label);
			onLocationFieldsChange({
				...result.city ? { city: result.city } : {},
				...result.area ? { area: result.area } : {}
			});
			pinChangeRef.current({
				latitude: result.latitude,
				longitude: result.longitude
			});
		} catch (caught) {
			if (controller.signal.aborted) return;
			setSearchError(caught instanceof GeocodeError ? caught.message : ADDRESS_NOT_FOUND);
			setMapVisible(true);
			setPlaceLabel(null);
		} finally {
			if (abortRef.current === controller) abortRef.current = null;
			setSearching(false);
		}
	}, [
		address,
		area,
		city,
		onLocationFieldsChange
	]);
	(0, import_react.useEffect)(() => {
		if (!googleMapsApiKey() || address.trim().length < 3) {
			setSuggestions([]);
			setSuggestionsOpen(false);
			return;
		}
		const timer = window.setTimeout(() => {
			setSuggestionsLoading(true);
			getAddressSuggestions(address, city, area).then((items) => {
				setSuggestions(items);
				setSuggestionsOpen(items.length > 0);
			}).catch((caught) => {
				setSuggestions([]);
				setSuggestionsOpen(false);
				if (caught instanceof GeocodeError) setSearchError(caught.message);
			}).finally(() => setSuggestionsLoading(false));
		}, 280);
		return () => window.clearTimeout(timer);
	}, [
		address,
		area,
		city
	]);
	const selectSuggestion = (0, import_react.useCallback)(async (suggestion) => {
		setSuggestionsOpen(false);
		setSuggestionsLoading(true);
		setSearchError(null);
		try {
			const place = await getPlaceDetails(suggestion.placeId);
			if (!place) {
				setSearchError(ADDRESS_NOT_FOUND);
				return;
			}
			const selectedAddress = place.formattedAddress || place.label;
			handleAddressChange(selectedAddress);
			onLocationFieldsChange({
				...place.city ? { city: place.city } : {},
				...place.area ? { area: place.area } : {}
			});
			setPlaceLabel(place.formattedAddress || place.label);
			setMoveHint(false);
			setMapVisible(true);
			flyRef.current = {
				latitude: place.latitude,
				longitude: place.longitude
			};
			pinChangeRef.current({
				latitude: place.latitude,
				longitude: place.longitude
			});
		} catch (caught) {
			setSearchError(caught instanceof GeocodeError ? caught.message : ADDRESS_NOT_FOUND);
		} finally {
			setSuggestionsLoading(false);
		}
	}, [handleAddressChange, onLocationFieldsChange]);
	const startMove = () => {
		setMoveHint(true);
		containerRef.current?.scrollIntoView({
			block: "center",
			behavior: "smooth"
		});
		mapRef.current?.invalidateSize();
	};
	const focusAddress = () => {
		addressRef.current?.focus();
		addressRef.current?.select();
	};
	const retryTiles = () => {
		const map = mapRef.current;
		const L = leafletRef.current;
		if (!map || !L) return;
		setTileError(false);
		mountTiles(map, L);
		map.invalidateSize();
	};
	const hint = !hasPin ? "Tap the map to drop the pin." : moveHint ? "Drag the pin, or tap the map, to move it — then confirm." : "Drag the pin or tap the map to fine-tune the position.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "listing-full-address",
					children: "Full address"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-1.5 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "listing-full-address",
							ref: addressRef,
							value: address,
							onChange: (event) => handleAddressChange(event.target.value),
							onFocus: () => suggestions.length > 0 && setSuggestionsOpen(true),
							onKeyDown: (event) => {
								if (event.key === "Enter") {
									event.preventDefault();
									if (suggestionsOpen && suggestions[0]) selectSuggestion(suggestions[0]);
									else runSearch();
								}
							},
							placeholder: "Unity Estates, Obawole, Lagos",
							autoComplete: "street-address",
							enterKeyHint: "search",
							"aria-describedby": "listing-full-address-help"
						}), suggestionsOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute left-0 right-0 top-[calc(100%+4px)] z-[1200] max-h-64 overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-[var(--shadow-lift)]",
							children: suggestions.map((suggestion) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "flex w-full items-start gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-secondary",
								onMouseDown: (event) => event.preventDefault(),
								onClick: () => void selectSuggestion(suggestion),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "mt-0.5 size-4 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "min-w-0 break-words",
									children: suggestion.description
								})]
							}, suggestion.placeId))
						}) : null]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						className: "shrink-0",
						onClick: () => void runSearch(),
						disabled: searching,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: searching ? "Searching…" : mapVisible ? "Update pin" : "Find on map"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sm:hidden",
								children: searching ? "…" : mapVisible ? "Update" : "Find"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: "listing-full-address-help",
					className: "mt-1.5 text-xs text-muted-foreground",
					children: "Include a landmark if it helps, e.g. “Near campus gate”. Press Enter or tap the button to drop a pin."
				})
			] }),
			searchError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "break-words",
						children: searchError
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						className: "mt-2",
						onClick: () => void runSearch(),
						disabled: searching,
						children: "Try again"
					})]
				})]
			}) : null,
			mapVisible ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							ref: containerRef,
							className: CONTAINER_CLASS
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute right-2 top-2 flex flex-col gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Zoom in",
								className: CONTROL_CLASS,
								onClick: () => {
									if (googleMapRef.current) googleMapRef.current.zoomIn();
									else mapRef.current?.zoomIn();
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Zoom out",
								className: CONTROL_CLASS,
								onClick: () => {
									if (googleMapRef.current) googleMapRef.current.zoomOut();
									else mapRef.current?.zoomOut();
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-4" })
							})]
						}),
						!mapReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: OVERLAY_CLASS,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Loading the map…"
							})
						}) : null,
						mapReady && tileError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: OVERLAY_CLASS,
							role: "alert",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-5 text-destructive" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: "The map tiles could not load."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Check your connection and retry — the pin stays exactly where it is."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									size: "sm",
									onClick: retryTiles,
									children: "Retry map"
								})
							]
						}) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-start gap-1.5 text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Move, { className: "mt-px size-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: hint })]
				})]
			}) : null,
			hasPin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("rounded-xl border p-3.5", confirmed ? "border-success/40 bg-success/5" : "border-border bg-secondary/60"),
				children: confirmed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "mt-0.5 size-4 shrink-0 text-success" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: "Location confirmed"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 break-words text-xs text-muted-foreground",
								children: placeLabel || address
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2.5 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "outline",
									size: "sm",
									onClick: startMove,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Move, {}), "Move pin"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "ghost",
									size: "sm",
									onClick: focusAddress,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit address"]
								})]
							})
						]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-1.5 text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4 text-primary" }), "Is this the correct location?"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 break-words text-xs text-muted-foreground",
						children: placeLabel || address
					}),
					moveHint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1.5 text-xs text-primary",
						children: "Drag the pin, or tap the map, to move it — then press “Use this pin”."
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "sm",
								className: "min-w-[8.5rem] flex-1 sm:flex-none",
								onClick: onConfirm,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {}), "Use this pin"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								className: "min-w-[8.5rem] flex-1 sm:flex-none",
								onClick: startMove,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Move, {}), "Move pin"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "ghost",
								size: "sm",
								className: "min-w-[8.5rem] flex-1 sm:flex-none",
								onClick: focusAddress,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit address"]
							})
						]
					})
				] })
			}) : null,
			confirmed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "rounded-lg border border-border bg-card px-3 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
						className: "cursor-pointer text-xs font-medium text-muted-foreground",
						children: "Advanced — confirmed pin coordinates"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 grid gap-2 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							className: "text-xs text-muted-foreground",
							children: ["Latitude", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								readOnly: true,
								"aria-label": "Confirmed latitude",
								className: "mt-1 h-9 tabular-nums",
								value: latitude?.toFixed(6) ?? ""
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							className: "text-xs text-muted-foreground",
							children: ["Longitude", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								readOnly: true,
								"aria-label": "Confirmed longitude",
								className: "mt-1 h-9 tabular-nums",
								value: longitude?.toFixed(6) ?? ""
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-[11px] text-muted-foreground",
						children: "Read-only — the pin you confirmed sets these values."
					})
				]
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "break-words rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive",
				children: error
			}) : null,
			suggestionsLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-xs text-muted-foreground",
				children: "Searching Nigerian places…"
			}) : null,
			!googleMapsApiKey() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				className: "flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm text-amber-950",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Google address search is not configured. Set ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: "VITE_GOOGLE_MAPS_API_KEY"
					}),
					" to enable suggestions and Google Maps."
				] })]
			}) : null
		]
	});
}
var Progress = import_react.forwardRef(({ className, value, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress$1, {
	ref,
	className: cn("relative h-2 w-full overflow-hidden rounded-full bg-secondary", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressIndicator, {
		className: "h-full w-full flex-1 bg-primary transition-transform",
		style: { transform: `translateX(-${100 - (value ?? 0)}%)` }
	})
}));
Progress.displayName = Progress$1.displayName;
var STEPS = [
	"Basics",
	"Location",
	"Pricing & units",
	"Details",
	"Photos",
	"Review"
];
function ListingWizard({ mode }) {
	const user = useCurrentFanectoUser();
	const publishListing = useFanecto((s) => s.publishListing);
	const uploadPropertyImage = useFanecto((s) => s.uploadPropertyImage);
	const saveListingDraft = useFanecto((s) => s.saveListingDraft);
	const landlords = useFanecto((s) => s.users.filter((u) => u.role === "landlord"));
	const navigate = useNavigate();
	const [step, setStep] = (0, import_react.useState)(0);
	const [landlordId, setLandlordId] = (0, import_react.useState)(landlords[0]?.id ?? "");
	const [title, setTitle] = (0, import_react.useState)("");
	const [type, setType] = (0, import_react.useState)("self-contain");
	const [city, setCity] = (0, import_react.useState)("Lagos");
	const [area, setArea] = (0, import_react.useState)("Yaba");
	/** Full address of the property — persisted as the backend's `address_line`. */
	const [addressHint, setAddressHint] = (0, import_react.useState)("");
	const [latitude, setLatitude] = (0, import_react.useState)(void 0);
	const [longitude, setLongitude] = (0, import_react.useState)(void 0);
	/** The landlord pressed "Use this pin" for the current coordinates. */
	const [pinConfirmed, setPinConfirmed] = (0, import_react.useState)(false);
	/** Blocking message set when Continue / Publish is attempted too early. */
	const [locationError, setLocationError] = (0, import_react.useState)(null);
	const [annualRent, setAnnualRent] = (0, import_react.useState)("800000");
	const [estateCharge, setEstateCharge] = (0, import_react.useState)("0");
	const [totalUnits, setTotalUnits] = (0, import_react.useState)("1");
	const [availableUnits, setAvailableUnits] = (0, import_react.useState)("1");
	const [bedrooms, setBedrooms] = (0, import_react.useState)("1");
	const [bathrooms, setBathrooms] = (0, import_react.useState)("1");
	const [description, setDescription] = (0, import_react.useState)("");
	const [amenities, setAmenities] = (0, import_react.useState)(["Prepaid meter"]);
	const [images, setImages] = (0, import_react.useState)([]);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [uploadError, setUploadError] = (0, import_react.useState)(null);
	const [videoUrl, setVideoUrl] = (0, import_react.useState)("");
	const addressText = addressHint.trim();
	const pinReady = hasValidCoordinates(latitude, longitude);
	/** Continue and Publish both require: address + valid pin + explicit confirm. */
	const locationReady = addressText.length > 0 && pinReady && pinConfirmed;
	(0, import_react.useEffect)(() => {
		if (locationError && locationReady) setLocationError(null);
	}, [locationError, locationReady]);
	if (mode === "agent" && user?.verificationStatus !== "verified") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		kicker: "Gated",
		title: "Verification required",
		description: "Only verified agents can publish eligible listings. Complete verification first."
	});
	const total = Math.max(1, Number(totalUnits) || 1);
	const available = Math.min(total, Math.max(0, Number(availableUnits) || 0));
	const occupied = total - available;
	const payload = {
		title: title || "Untitled listing",
		type,
		bedrooms: Number(bedrooms) || 1,
		bathrooms: Number(bathrooms) || 1,
		toilets: Number(bathrooms) || 1,
		city,
		area,
		state: city === "Abuja" ? "FCT" : city,
		addressHint: addressText || area,
		latitude: pinReady ? latitude : void 0,
		longitude: pinReady ? longitude : void 0,
		locationConfirmed: pinReady && pinConfirmed,
		annualRent: Number(annualRent) || 0,
		serviceCharge: Number(estateCharge) || void 0,
		totalUnits: total,
		availableUnits: available,
		availableFrom: "2026-11-01",
		landlordId: mode === "landlord" ? user?.id ?? "" : landlordId,
		agentId: mode === "agent" ? user?.id : void 0,
		description: description || "Details to be confirmed at inspection.",
		amenities,
		images: images.map((img) => img.url),
		videoUrl: videoUrl || void 0,
		furnished: "unfurnished",
		imageKeys: images.map((img) => img.key)
	};
	const canContinueFromPhotos = images.length >= 4 && !uploading;
	async function addFiles(fileList) {
		if (!fileList || fileList.length === 0) return;
		const files = Array.from(fileList);
		const nonImages = files.filter((f) => !f.type.startsWith("image/"));
		const imageFiles = files.filter((f) => f.type.startsWith("image/"));
		if (imageFiles.length === 0) {
			setUploadError("Choose image files (JPEG, PNG or WebP).");
			return;
		}
		setUploading(true);
		setUploadError(null);
		const added = [];
		const failures = nonImages.map((f) => `${f.name}: not an image.`);
		for (const file of imageFiles) {
			const res = await uploadPropertyImage(file);
			if (res.ok && res.key) added.push({
				key: res.key,
				url: res.url || ""
			});
			else failures.push(`${file.name}: ${res.error ?? "upload failed."}`);
		}
		if (added.length) setImages((prev) => [...prev, ...added]);
		setUploading(false);
		if (failures.length) setUploadError(failures.join(" "));
	}
	/** Editing the address invalidates the confirmed pin until it is re-searched. */
	function handleAddressChange(value) {
		setAddressHint(value);
		setPinConfirmed(false);
		setLocationError(null);
	}
	/** Every pin move (drag or map tap) clears confirmation — never silent. */
	function handlePinChange(coords) {
		setLatitude(coords.latitude);
		setLongitude(coords.longitude);
		setPinConfirmed(false);
		setLocationError(null);
	}
	function handlePinConfirm() {
		setPinConfirmed(true);
		setLocationError(null);
	}
	function handleContinue() {
		if (step === 1) {
			const message = locationValidationMessage({
				addressText,
				pinReady,
				confirmed: pinConfirmed
			});
			if (message) {
				setLocationError(message);
				toast.error(message);
				return;
			}
		}
		setStep((s) => s + 1);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: STEPS[step],
				title: mode === "agent" ? "New authorised listing" : "List a property",
				description: `Step ${step + 1} of ${STEPS.length}. Homes first — complete the facts a seeker needs before photos.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
				value: (step + 1) / STEPS.length * 100,
				className: "mt-4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-4",
				children: [
					step === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						mode === "agent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Landlord who authorised this listing" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: landlordId,
							onValueChange: setLandlordId,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "mt-1.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: landlords.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: l.id,
								children: l.displayName
							}, l.id)) })]
						})] }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Title" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1.5",
							value: title,
							onChange: (e) => setTitle(e.target.value),
							placeholder: "e.g. Bright self-contain near UNILAG gate"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Type" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: type,
							onValueChange: (v) => setType(v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "mt-1.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: PROPERTY_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: t.value,
								children: t.label
							}, t.value)) })]
						})] })
					] }),
					step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocationPicker, {
							address: addressHint,
							onAddressChange: handleAddressChange,
							latitude,
							longitude,
							confirmed: pinConfirmed,
							onPinChange: handlePinChange,
							onConfirm: handlePinConfirm,
							error: locationError,
							city,
							area,
							onLocationFieldsChange: (fields) => {
								if (fields.city) setCity(fields.city);
								if (fields.area) setArea(fields.area);
								setPinConfirmed(false);
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "City" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: city,
								onChange: (e) => setCity(e.target.value)
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Area" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: area,
								onChange: (e) => setArea(e.target.value)
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "City and area drive browse filters. The confirmed pin is public on the listing — students and inspectors use it for directions and transport quotes."
						})
					] }),
					step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Annual rent (₦)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: annualRent,
								onChange: (e) => setAnnualRent(e.target.value),
								inputMode: "numeric"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-xs text-muted-foreground",
								children: "Show annual rent only. Fanecto's 5% platform fee is applied at rental checkout — not here."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Estate / service charge (₦, optional)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: estateCharge,
								onChange: (e) => setEstateCharge(e.target.value),
								inputMode: "numeric"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-xs text-muted-foreground",
								children: "Landlord or estate charge only. This is not a Fanecto fee."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Total units" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: totalUnits,
								onChange: (e) => {
									setTotalUnits(e.target.value);
									const t = Math.max(1, Number(e.target.value) || 1);
									if (Number(availableUnits) > t) setAvailableUnits(String(t));
								},
								inputMode: "numeric"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Available units" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: availableUnits,
								onChange: (e) => setAvailableUnits(e.target.value),
								inputMode: "numeric"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Occupied units (calculated): ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-foreground",
									children: occupied
								}),
								". You can update availability later; units may be rented outside Fanecto."
							]
						})
					] }),
					step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Bedrooms" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: bedrooms,
								onChange: (e) => setBedrooms(e.target.value)
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Bathrooms" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: bathrooms,
								onChange: (e) => setBathrooms(e.target.value)
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Description" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							className: "mt-1.5",
							value: description,
							onChange: (e) => setDescription(e.target.value),
							rows: 4,
							placeholder: "Honest description of the unit, utilities, and neighbourhood."
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-medium",
							children: "Amenities"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 grid grid-cols-2 gap-2",
							children: AMENITIES.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
									checked: amenities.includes(a),
									onCheckedChange: (c) => setAmenities((prev) => c ? [...prev, a] : prev.filter((x) => x !== a))
								}), a]
							}, a))
						})] })
					] }),
					step === 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Photos (minimum 4)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: "At least 4 clear photos of the actual unit. Photos upload to Fanecto and are attached to the listing when you publish. Maximum 1 short video optional."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3",
								children: [images.map((img, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [img.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: img.url,
										alt: "",
										className: "media h-28 w-full rounded-lg object-cover"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex h-28 w-full items-center justify-center rounded-lg bg-secondary text-xs text-muted-foreground",
										children: "Uploaded"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "absolute right-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white",
										onClick: () => setImages((prev) => prev.filter((_, idx) => idx !== i)),
										children: "Remove"
									})]
								}, img.key)), uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-28 w-full items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground",
									children: "Uploading…"
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "file",
									accept: "image/*",
									multiple: true,
									disabled: uploading,
									onChange: (e) => {
										addFiles(e.target.files);
										e.target.value = "";
									}
								})
							}),
							uploadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-destructive",
								children: uploadError
							}) : null,
							images.length < 4 && !uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-destructive",
								children: [
									"Add at least ",
									4 - images.length,
									" more photo(s)."
								]
							}) : null
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Video URL (optional, max 1)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: videoUrl,
								onChange: (e) => setVideoUrl(e.target.value),
								placeholder: "Optional short tour video URL"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: "The backend has no video field yet — this URL is not saved with the listing."
							})
						] })]
					}),
					step === 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 rounded-xl bg-secondary p-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-base",
								children: payload.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "break-words",
								children: addressText || "Full address not set yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								payload.area,
								", ",
								payload.city,
								" · ₦",
								payload.annualRent.toLocaleString("en-NG"),
								" / year"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: locationReady ? "text-xs text-success" : "text-xs text-destructive",
								children: locationReady ? "Location confirmed — full address and public pin are set." : "Location incomplete: enter the full address and confirm the map pin before publishing."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Units: ",
								available,
								" available of ",
								total,
								" total (",
								occupied,
								" occupied)"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								images.length,
								" photos",
								videoUrl ? " · 1 video" : ""
							] }),
							(payload.serviceCharge ?? 0) > 0 || total > 1 || available < total || videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"The backend has no field for yet (won't be saved):",
									" ",
									[
										(payload.serviceCharge ?? 0) > 0 ? "estate / service charge" : "",
										total > 1 || available < total ? "unit counts" : "",
										videoUrl ? "video URL" : ""
									].filter(Boolean).join(", ")
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground",
								children: "Publishing does not mean Fanecto verified legal ownership. Inspection is a separate flow. Fanecto's 5% platform fee appears only at rental checkout."
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap gap-2",
				children: [
					step > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setStep((s) => s - 1),
						children: "Back"
					}) : null,
					step < STEPS.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						disabled: step === 4 && !canContinueFromPhotos,
						onClick: handleContinue,
						children: "Continue"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						disabled: uploading,
						onClick: async () => {
							if (uploading) {
								toast.error("Wait for the photo uploads to finish.");
								return;
							}
							if (images.length < 4) {
								toast.error("At least 4 photos are required.");
								return;
							}
							const locationMessage = locationValidationMessage({
								addressText,
								pinReady,
								confirmed: pinConfirmed
							});
							if (locationMessage) {
								setStep(1);
								setLocationError(locationMessage);
								toast.error(locationMessage);
								return;
							}
							const res = await publishListing(payload);
							if (!res.ok) toast.error(res.error);
							else {
								if (res.imageErrors?.length) toast.error(`Listing published, but ${res.imageErrors.length} photo(s) failed to attach: ${res.imageErrors[0]}`);
								else toast.success(`Listing published to the marketplace${res.attachedImages ? ` with ${res.attachedImages} photo(s)` : ""}.`);
								if (res.unsupported?.length) toast.message(`Not saved (the backend has no field for): ${res.unsupported.join(", ")}.`);
								navigate({ to: mode === "agent" ? "/agent/properties" : "/landlord/properties" });
							}
						},
						children: "Publish"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						onClick: () => {
							saveListingDraft(payload);
							toast.message("Draft saved on this device.");
						},
						children: "Save draft"
					})
				]
			})
		]
	});
}
//#endregion
export { ListingWizard as t };
