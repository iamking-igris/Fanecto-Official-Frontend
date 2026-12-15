import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, MapPin, Minus, Move, Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  ADDRESS_NOT_FOUND,
  FALLBACK_CENTER,
  GeocodeError,
  createGoogleMap,
  geocodeAddress,
  getAddressSuggestions,
  getPlaceDetails,
  googleMapsApiKey,
  hasValidCoordinates,
  isNigeriaCoordinate,
  reverseGeocode,
  type AddressSuggestion,
  type GoogleMapHandle,
} from "@/lib/fanecto/location";
import "leaflet/dist/leaflet.css";

type LeafletNS = typeof import("leaflet");
type LeafletMap = import("leaflet").Map;
type LeafletMarker = import("leaflet").Marker;
type LeafletTileLayer = import("leaflet").TileLayer;
type LeafletMouseEvent = import("leaflet").LeafletMouseEvent;

/** Teardrop pin drawn inline so no icon assets have to be bundled. */
const PIN_HTML =
  '<svg width="30" height="42" viewBox="0 0 30 42" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
  '<path d="M15 0C6.716 0 0 6.716 0 15c0 10.5 15 27 15 27s15-16.5 15-27C30 6.716 23.284 0 15 0z" fill="#a1112b" stroke="#151515" stroke-width="1.5"/>' +
  '<circle cx="15" cy="15" r="5.5" fill="#fffdf9"/></svg>';

const CONTAINER_CLASS =
  "h-64 w-full overflow-hidden rounded-xl border border-border bg-muted sm:h-72";
const OVERLAY_CLASS =
  "absolute inset-0 z-[1000] flex flex-col items-center justify-center gap-2 bg-card/90 px-4 text-center text-sm";
const CONTROL_CLASS =
  "z-[1000] flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground shadow-[var(--shadow-border)] transition-colors hover:bg-secondary";

const MAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const MAP_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

export interface LocationPickerProps {
  /** Full address text — the field the landlord types into. */
  address: string;
  onAddressChange: (value: string) => void;
  latitude?: number;
  longitude?: number;
  /** True once the landlord pressed "Use this pin" for the current pin. */
  confirmed: boolean;
  /** Fired by every pin move (drag or map tap) — the caller must clear `confirmed`. */
  onPinChange: (coords: { latitude: number; longitude: number }) => void;
  /** Fired by "Use this pin". */
  onConfirm: () => void;
  /** Blocking validation message from the wizard, shown beside the actions. */
  error?: string | null;
  /** Existing browse-filter fields, editable after Google suggestions fill them. */
  city: string;
  area: string;
  onLocationFieldsChange: (fields: { city?: string; area?: string }) => void;
}

/**
 * Address → map → confirm pin.
 *
 * The landlord types a full address, searches, gets a suggested pin, then
 * either accepts it ("Use this pin") or moves it (drag the pin / tap the map).
 * Coordinates only ever come from the geocoder or from an explicit pin move,
 * and the location is never valid until the landlord confirms it.
 */
export function LocationPicker({
  address,
  onAddressChange,
  latitude,
  longitude,
  confirmed,
  onPinChange,
  onConfirm,
  error,
  city,
  area,
  onLocationFieldsChange,
}: LocationPickerProps) {
  const addressRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<LeafletNS | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const tilesRef = useRef<LeafletTileLayer | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  /** Set when a fresh geocode wants the map to fly to the new pin. */
  const flyRef = useRef<{ latitude: number; longitude: number } | null>(null);
  /** Latest props, read by the imperative map handlers. */
  const pinChangeRef = useRef(onPinChange);
  pinChangeRef.current = onPinChange;
  const latRef = useRef(latitude);
  const lngRef = useRef(longitude);
  latRef.current = latitude;
  lngRef.current = longitude;

  const hasPin = hasValidCoordinates(latitude, longitude);
  const [mapVisible, setMapVisible] = useState(hasPin);
  const [mapReady, setMapReady] = useState(false);
  const [tileError, setTileError] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [moveHint, setMoveHint] = useState(false);
  const [placeLabel, setPlaceLabel] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const googleMapRef = useRef<GoogleMapHandle | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Any address edit invalidates the in-flight search and the suggested label;
  // the wizard clears confirmation on the same edit so text and pin reagree.
  const handleAddressChange = useCallback(
    (value: string) => {
      abortRef.current?.abort();
      abortRef.current = null;
      setSearching(false);
      setSearchError(null);
      setPlaceLabel(null);
      setMoveHint(false);
      onAddressChange(value);
    },
    [onAddressChange],
  );

  const handlePinMoved = useCallback((nextLatitude: number, nextLongitude: number) => {
    if (!isNigeriaCoordinate(nextLatitude, nextLongitude)) {
      setSearchError("That result looks outside Nigeria. Please refine the address.");
      return;
    }
    setSearchError(null);
    setMoveHint(false);
    setPlaceLabel(null);
    pinChangeRef.current({ latitude: nextLatitude, longitude: nextLongitude });
    void reverseGeocode(nextLatitude, nextLongitude)
      .then((label) => setPlaceLabel(label))
      .catch(() => undefined);
  }, []);

  /** Adds the tile layer (fresh load) with its failure banner wiring. */
  const mountTiles = useCallback((map: LeafletMap, L: LeafletNS) => {
    tilesRef.current?.remove();
    let failures = 0;
    const tiles = L.tileLayer(MAP_TILE_URL, { maxZoom: 19, attribution: MAP_ATTRIBUTION });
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
  const attachMarker = useCallback(
    (animate: boolean) => {
      const L = leafletRef.current;
      const map = mapRef.current;
      if (!L || !map) return;
      const nextLatitude = latRef.current;
      const nextLongitude = lngRef.current;
      if (!hasValidCoordinates(nextLatitude, nextLongitude)) return;
      const target: [number, number] = [nextLatitude, nextLongitude as number];

      if (!markerRef.current) {
        const marker = L.marker(target, {
          draggable: true,
          keyboard: true,
          riseOnHover: true,
          title: "Drag to move the property pin",
          icon: L.divIcon({ className: "", iconSize: [30, 42], iconAnchor: [15, 42], html: PIN_HTML }),
        });
        marker.addTo(map);
        marker.on("dragend", () => {
          const point = marker.getLatLng();
          handlePinMoved(point.lat, point.lng);
        });
        markerRef.current = marker;
      } else {
        const current = markerRef.current.getLatLng();
        const moved =
          Math.abs(current.lat - target[0]) > 1e-9 || Math.abs(current.lng - target[1]) > 1e-9;
        if (moved || !animate) markerRef.current.setLatLng(target);
      }

      const fly = flyRef.current;
      if (fly && animate) {
        flyRef.current = null;
        map.flyTo([fly.latitude, fly.longitude], Math.max(map.getZoom(), 16), { duration: 0.6 });
      }
    },
    [handlePinMoved],
  );

  // --- Map lifecycle -------------------------------------------------------

  useEffect(() => {
    if (!mapVisible) return;
    const container = containerRef.current;
    if (!container || mapRef.current || googleMapRef.current) return;

    let disposed = false;
    void (async () => {
      const startLatitude = latRef.current;
      const startLongitude = lngRef.current;
      const hasStart = hasValidCoordinates(startLatitude, startLongitude);
      const center = hasStart
        ? { latitude: startLatitude as number, longitude: startLongitude as number }
        : FALLBACK_CENTER;

      if (googleMapsApiKey()) {
        try {
          const googleHandle = await createGoogleMap(
            containerRef.current as HTMLElement,
            center.latitude,
            center.longitude,
            handlePinMoved,
          );
          if (!disposed && googleHandle) {
            googleMapRef.current = googleHandle;
            setMapReady(true);
            return;
          }
        } catch (caught) {
          if (!disposed) {
            setSearchError(caught instanceof Error ? caught.message : "Google Maps could not load.");
          }
        }
      }

      const mod = (await import("leaflet")) as LeafletNS & { default?: LeafletNS };
      const L = mod.default ?? mod;
      if (disposed || mapRef.current || !containerRef.current) return;
      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: [center.latitude, center.longitude],
        zoom: hasStart ? 16 : 5,
        zoomControl: false,
        scrollWheelZoom: false,
        attributionControl: true,
      });
      mapRef.current = map;
      mountTiles(map, L);

      map.on("click", (event: LeafletMouseEvent) => {
        handlePinMoved(event.latlng.lat, event.latlng.lng);
      });

      // Show the pin if the address already resolved, otherwise wait for a tap.
      attachMarker(false);
      flyRef.current = null; // the map opens centred on the current pin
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
  }, [mapVisible, attachMarker, handlePinMoved, mountTiles]);

  // Keep the pin in step with the address search result.
  useEffect(() => {
    if (!hasPin || !mapReady) return;
    if (googleMapRef.current) {
      googleMapRef.current.setPin(latitude as number, longitude as number);
      return;
    }
    attachMarker(true);
  }, [hasPin, mapReady, latitude, longitude, attachMarker]);

  // --- Address search ------------------------------------------------------

  const runSearch = useCallback(async () => {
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
      flyRef.current = { latitude: result.latitude, longitude: result.longitude };
      setMapVisible(true);
      setMoveHint(false);
      setPlaceLabel(result.label);
      onLocationFieldsChange({
        ...(result.city ? { city: result.city } : {}),
        ...(result.area ? { area: result.area } : {}),
      });
      pinChangeRef.current({ latitude: result.latitude, longitude: result.longitude });
    } catch (caught) {
      if (controller.signal.aborted) return;
      setSearchError(caught instanceof GeocodeError ? caught.message : ADDRESS_NOT_FOUND);
      // The landlord can still place the pin by hand, so show the map with a
      // clear "tap to drop the pin" instruction instead of blocking the step.
      setMapVisible(true);
      setPlaceLabel(null);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setSearching(false);
    }
  }, [address, area, city, onLocationFieldsChange]);

  useEffect(() => {
    if (!googleMapsApiKey() || address.trim().length < 3) {
      setSuggestions([]);
      setSuggestionsOpen(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setSuggestionsLoading(true);
      void getAddressSuggestions(address, city, area)
        .then((items) => {
          setSuggestions(items);
          setSuggestionsOpen(items.length > 0);
        })
        .catch((caught) => {
          setSuggestions([]);
          setSuggestionsOpen(false);
          if (caught instanceof GeocodeError) setSearchError(caught.message);
        })
        .finally(() => setSuggestionsLoading(false));
    }, 280);

    return () => window.clearTimeout(timer);
  }, [address, area, city]);

  const selectSuggestion = useCallback(async (suggestion: AddressSuggestion) => {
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
        ...(place.city ? { city: place.city } : {}),
        ...(place.area ? { area: place.area } : {}),
      });
      setPlaceLabel(place.formattedAddress || place.label);
      setMoveHint(false);
      setMapVisible(true);
      flyRef.current = { latitude: place.latitude, longitude: place.longitude };
      pinChangeRef.current({ latitude: place.latitude, longitude: place.longitude });
    } catch (caught) {
      setSearchError(caught instanceof GeocodeError ? caught.message : ADDRESS_NOT_FOUND);
    } finally {
      setSuggestionsLoading(false);
    }
  }, [handleAddressChange, onLocationFieldsChange]);

  const startMove = () => {
    setMoveHint(true);
    containerRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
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

  const hint = !hasPin
    ? "Tap the map to drop the pin."
    : moveHint
      ? "Drag the pin, or tap the map, to move it — then confirm."
      : "Drag the pin or tap the map to fine-tune the position.";

  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor="listing-full-address">Full address</Label>
        <div className="mt-1.5 flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Input
              id="listing-full-address"
              ref={addressRef}
              value={address}
              onChange={(event) => handleAddressChange(event.target.value)}
              onFocus={() => suggestions.length > 0 && setSuggestionsOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  if (suggestionsOpen && suggestions[0]) void selectSuggestion(suggestions[0]);
                  else void runSearch();
                }
              }}
              placeholder="Unity Estates, Obawole, Lagos"
              autoComplete="street-address"
              enterKeyHint="search"
              aria-describedby="listing-full-address-help"
            />
            {suggestionsOpen ? (
              <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-[1200] max-h-64 overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-[var(--shadow-lift)]">
                {suggestions.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion.placeId}
                    className="flex w-full items-start gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-secondary"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => void selectSuggestion(suggestion)}
                  >
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span className="min-w-0 break-words">{suggestion.description}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <Button
            type="button"
            variant="outline"
            className="shrink-0"
            onClick={() => void runSearch()}
            disabled={searching}
          >
            <Search />
            <span className="hidden sm:inline">
              {searching ? "Searching…" : mapVisible ? "Update pin" : "Find on map"}
            </span>
            <span className="sm:hidden">{searching ? "…" : mapVisible ? "Update" : "Find"}</span>
          </Button>
        </div>
        <p id="listing-full-address-help" className="mt-1.5 text-xs text-muted-foreground">
          Include a landmark if it helps, e.g. “Near campus gate”. Press Enter or tap the button to
          drop a pin.
        </p>
      </div>

      {searchError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="break-words">{searchError}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => void runSearch()}
              disabled={searching}
            >
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {mapVisible ? (
        <div className="space-y-2">
          <div className="relative">
            <div ref={containerRef} className={CONTAINER_CLASS} />
            <div className="absolute right-2 top-2 flex flex-col gap-1">
              <button
                type="button"
                aria-label="Zoom in"
                className={CONTROL_CLASS}
                onClick={() => {
                  if (googleMapRef.current) googleMapRef.current.zoomIn();
                  else mapRef.current?.zoomIn();
                }}
              >
                <Plus className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                className={CONTROL_CLASS}
                onClick={() => {
                  if (googleMapRef.current) googleMapRef.current.zoomOut();
                  else mapRef.current?.zoomOut();
                }}
              >
                <Minus className="size-4" />
              </button>
            </div>
            {!mapReady ? (
              <div className={OVERLAY_CLASS}>
                <span className="text-muted-foreground">Loading the map…</span>
              </div>
            ) : null}
            {mapReady && tileError ? (
              <div className={OVERLAY_CLASS} role="alert">
                <AlertTriangle className="size-5 text-destructive" />
                <p className="font-medium">The map tiles could not load.</p>
                <p className="text-xs text-muted-foreground">
                  Check your connection and retry — the pin stays exactly where it is.
                </p>
                <Button type="button" variant="outline" size="sm" onClick={retryTiles}>
                  Retry map
                </Button>
              </div>
            ) : null}
          </div>
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Move className="mt-px size-3.5 shrink-0" />
            <span>{hint}</span>
          </p>
        </div>
      ) : null}

      {hasPin ? (
        <div
          className={cn(
            "rounded-xl border p-3.5",
            confirmed
              ? "border-success/40 bg-success/5"
              : "border-border bg-secondary/60",
          )}
        >
          {confirmed ? (
            <div className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-success" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">Location confirmed</p>
                <p className="mt-0.5 break-words text-xs text-muted-foreground">
                  {placeLabel || address}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={startMove}>
                    <Move />
                    Move pin
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={focusAddress}>
                    <Pencil />
                    Edit address
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <p className="flex items-center gap-1.5 text-sm font-medium">
                <MapPin className="size-4 text-primary" />
                Is this the correct location?
              </p>
              <p className="mt-1 break-words text-xs text-muted-foreground">
                {placeLabel || address}
              </p>
              {moveHint ? (
                <p className="mt-1.5 text-xs text-primary">
                  Drag the pin, or tap the map, to move it — then press “Use this pin”.
                </p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="min-w-[8.5rem] flex-1 sm:flex-none"
                  onClick={onConfirm}
                >
                  <Check />
                  Use this pin
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-w-[8.5rem] flex-1 sm:flex-none"
                  onClick={startMove}
                >
                  <Move />
                  Move pin
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-w-[8.5rem] flex-1 sm:flex-none"
                  onClick={focusAddress}
                >
                  <Pencil />
                  Edit address
                </Button>
              </div>
            </>
          )}
        </div>
      ) : null}

      {confirmed ? (
        <details className="rounded-lg border border-border bg-card px-3 py-2">
          <summary className="cursor-pointer text-xs font-medium text-muted-foreground">
            Advanced — confirmed pin coordinates
          </summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Label className="text-xs text-muted-foreground">
              Latitude
              <Input
                readOnly
                aria-label="Confirmed latitude"
                className="mt-1 h-9 tabular-nums"
                value={latitude?.toFixed(6) ?? ""}
              />
            </Label>
            <Label className="text-xs text-muted-foreground">
              Longitude
              <Input
                readOnly
                aria-label="Confirmed longitude"
                className="mt-1 h-9 tabular-nums"
                value={longitude?.toFixed(6) ?? ""}
              />
            </Label>
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Read-only — the pin you confirmed sets these values.
          </p>
        </details>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="break-words rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      {suggestionsLoading ? (
        <p className="mt-1.5 text-xs text-muted-foreground">Searching Nigerian places…</p>
      ) : null}

      {!googleMapsApiKey() ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm text-amber-950"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>
            Google address search is not configured. Set <span className="font-medium">VITE_GOOGLE_MAPS_API_KEY</span> to enable suggestions and Google Maps.
          </p>
        </div>
      ) : null}
    </div>
  );
}
