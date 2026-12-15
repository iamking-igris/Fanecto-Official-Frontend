import { MapPin } from "lucide-react";
import { googleMapsApiKey, hasValidCoordinates } from "@/lib/fanecto/location";

export interface PropertyMapProps {
  latitude?: number;
  longitude?: number;
  /** Human-readable address — the text half of the listing's location. */
  address?: string;
  area?: string;
  city?: string;
  className?: string;
}

const toUrlNumber = (value: number) => Number(value.toFixed(6));

/**
 * Read-only public map for a listing. Renders the confirmed pin exactly as the
 * landlord placed it (source of truth: saved latitude/longitude) alongside the
 * address text, so seekers and inspectors can orient themselves without
 * guessing from prose. Returns nothing when no valid pin was ever saved —
 * coordinates are never invented for display.
 */
export function PropertyMap({ latitude, longitude, address, area, city, className }: PropertyMapProps) {
  if (!hasValidCoordinates(latitude, longitude)) return null;
  const lat = latitude as number;
  const lng = longitude as number;
  const lat6 = toUrlNumber(lat);
  const lng6 = toUrlNumber(lng);
  const span = 0.01;
  const bbox = [lng - span, lat - span, lng + span, lat + span].map((v) => v.toFixed(6)).join("%2C");
  const label = address?.trim() || [area, city].filter(Boolean).join(", ");

  return (
    <section className={className ?? "mt-8"}>
      <h2 className="font-display text-2xl">Location</h2>
      <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
        <span className="min-w-0 break-words">
          {label || "Exact pin set by the lister"}
          <span className="block text-xs text-muted-foreground/80">
            Exact pin placed by the lister — use it for directions and transport quotes.
          </span>
        </span>
      </p>
      <div className="mt-3 overflow-hidden rounded-2xl border border-border">
        {googleMapsApiKey() ? (
          <iframe
            title="Property location on Google Maps"
            className="h-64 w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.google.com/maps?q=${lat6},${lng6}&z=16&output=embed&key=${encodeURIComponent(googleMapsApiKey())}`}
          />
        ) : (
          <iframe
            title="Property location on OpenStreetMap"
            className="h-64 w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat6}%2C${lng6}`}
          />
        )}
      </div>
      <a
        href={googleMapsApiKey()
          ? `https://www.google.com/maps?q=${lat6},${lng6}`
          : `https://www.openstreetmap.org/?mlat=${lat6}&mlon=${lng6}#map=17/${lat6}/${lng6}`}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
      >
        {googleMapsApiKey() ? "Open this pin in Google Maps" : "Open this pin in OpenStreetMap"}
      </a>
    </section>
  );
}
