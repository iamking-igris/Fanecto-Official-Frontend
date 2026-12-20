import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { MapViewToggle } from "./map-view-toggle";
import { formatPlace } from "@/lib/fanecto/format";
import {
  STREET_LEVEL_ZOOM,
  createGoogleMap,
  googleMapsApiKey,
  hasValidCoordinates,
  osmEmbedSrc,
  propertyDirectionsUrl,
  subscribeGoogleMapsFailure,
  type GoogleMapHandle,
} from "@/lib/fanecto/location";

export interface PropertyMapProps {
  latitude?: number;
  longitude?: number;
  /** The landlord's typed address (`address_line`). */
  address?: string;
  /** Google's canonical address, when the listing saved one. */
  formattedAddress?: string;
  area?: string;
  city?: string;
  className?: string;
}

/**
 * Read-only map for a listing. The marker is the saved latitude/longitude,
 * not a search for the address text. Without a Maps key, OpenStreetMap embeds
 * the same coordinates.
 */
export function PropertyMap({
  latitude,
  longitude,
  address,
  formattedAddress,
  area,
  city,
  className,
}: PropertyMapProps) {
  const valid = hasValidCoordinates(latitude, longitude);
  const lat = valid ? (latitude as number) : 0;
  const lng = valid ? (longitude as number) : 0;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GoogleMapHandle | null>(null);
  const hasKey = googleMapsApiKey().length > 0;
  const [failed, setFailed] = useState(false);
  const [mapHandle, setMapHandle] = useState<GoogleMapHandle | null>(null);

  useEffect(
    () =>
      subscribeGoogleMapsFailure(() => {
        mapRef.current?.dispose();
        mapRef.current = null;
        setMapHandle(null);
        setFailed(true);
      }),
    [],
  );

  useEffect(() => {
    if (!valid || !hasKey) return;
    const container = containerRef.current;
    if (!container) return;
    let disposed = false;
    setFailed(false);
    setMapHandle(null);
    void (async () => {
      try {
        const handle = await createGoogleMap(container, lat, lng, undefined, {
          zoom: STREET_LEVEL_ZOOM,
          draggable: false,
          gestureHandling: "cooperative",
        });
        if (disposed) {
          handle?.dispose();
          return;
        }
        if (!handle) {
          setFailed(true);
          return;
        }
        mapRef.current = handle;
        handle.focusPin(lat, lng);
        setMapHandle(handle);
      } catch {
        if (!disposed) setFailed(true);
      }
    })();
    return () => {
      disposed = true;
      mapRef.current?.dispose();
      mapRef.current = null;
    };
  }, [valid, hasKey, lat, lng]);

  if (!valid) return null;

  const canonical = formattedAddress?.trim() || "";
  const typed = address?.trim() || "";
  const label = canonical || typed || formatPlace(area, city) || "Not set";
  const showTyped = Boolean(typed && canonical && typed !== canonical);
  const useEmbed = !hasKey || failed;

  return (
    <section className={className ?? "mt-8"}>
      <h2 className="font-display text-2xl">Location</h2>
      <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
        <span className="min-w-0 break-words">
          {label || "Exact pin set by the lister"}
          {showTyped ? <span className="block">{typed}</span> : null}
          <span className="block text-xs text-muted-foreground/80">
            Exact pin placed by the lister — use it for directions and transport quotes.
          </span>
        </span>
      </p>
      <div className="relative mt-3 h-64 overflow-hidden rounded-2xl border border-border bg-muted">
        {useEmbed ? (
          <iframe
            title="Property location"
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={osmEmbedSrc(lat, lng)}
          />
        ) : (
          <>
            <div ref={containerRef} className="h-full w-full" />
            {mapHandle && <MapViewToggle map={mapHandle} />}
          </>
        )}
      </div>
      {useEmbed ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {failed ? "The interactive Google map could not load. " : ""}
          For satellite view, open this same pin in Google Maps.
        </p>
      ) : null}
      <a
        href={propertyDirectionsUrl(lat, lng)}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
      >
        Open this pin in Google Maps
      </a>
    </section>
  );
}
