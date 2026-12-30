import { Link } from "@tanstack/react-router";
import { Heart, MapPin } from "lucide-react";
import { FanectoVerifiedBadge, IdentityVerifiedBadge, InspectedBadge } from "@/components/fanecto/badges";
import { listingContact } from "@/lib/fanecto/property-management";
import { Button } from "@/components/ui/button";
import { ListingPhoto } from "@/components/fanecto/listing-photo";
import { listingCoverPhoto } from "@/lib/fanecto/listing-image";
import { bedsLabel, formatNaira, formatPlace, listingCoverUrl, propertyTypeLabel, rentPeriodLabel, unitsAvailabilityLabel } from "@/lib/fanecto/format";
import { useFanecto } from "@/lib/fanecto/store";
import type { Property } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";

export function PropertyCard({ property, featured }: { property: Property; featured?: boolean }) {
  const saved = useFanecto((s) => s.savedIds.includes(property.id));
  const toggleSave = useFanecto((s) => s.toggleSave);
  const contact = listingContact(property);
  const provider = useFanecto((s) =>
    s.users.find((u) => u.id === (contact?.id ?? property.agentId ?? property.landlordId)),
  );
  const contactName = contact?.displayName ?? provider?.displayName;
  const unavailable = property.status !== "published";
  const cover = listingCoverUrl(property);
  const coverPhoto = listingCoverPhoto(property);
  const unitsLabel = unitsAvailabilityLabel(property);

  return (
    <article className={cn("group relative flex min-w-0 flex-col rounded-2xl border border-border bg-card shadow-sm", featured && "md:col-span-2")}>
      <Link
        to="/properties/$id"
        params={{ id: property.id }}
        className="relative block overflow-hidden rounded-t-2xl bg-secondary"
      >
        {cover ? (
          <ListingPhoto
            photo={coverPhoto && "url" in coverPhoto ? coverPhoto : { url: cover }}
            alt={property.title}
            size="thumb"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            width={480}
            height={320}
            className={cn(
              "media aspect-[4/3] h-52 w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] sm:h-64",
              featured && "md:h-80",
              unavailable && "opacity-70",
            )}
          />
        ) : (
          <div
            className={cn(
              "flex h-52 w-full items-center justify-center bg-secondary text-sm text-muted-foreground sm:h-64",
              featured && "md:h-80",
            )}
          >
            No photo yet
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-charcoal/55 to-transparent" />
        <div className="absolute left-3 top-3 right-14 flex flex-wrap gap-1.5">
          <InspectedBadge inspected={property.inspected} />
          {property.agentManaged ? (
            <span className="rounded-full bg-card/95 px-2.5 py-1 text-xs font-medium text-foreground">
              Agent-Managed
            </span>
          ) : null}
          {unavailable ? (
            <span className="rounded-full bg-card/95 px-2.5 py-1 text-xs font-medium text-foreground">
              {property.status === "rented" ? "Rented" : "Unavailable"}
            </span>
          ) : null}
        </div>
      </Link>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label={saved ? "Unsave home" : "Save home"}
        className="absolute right-3 top-3 size-10 rounded-full bg-card/90 shadow-[var(--shadow-border)] transition-transform duration-150 hover:bg-card"
        onClick={(e) => {
          e.preventDefault();
          toggleSave(property.id);
        }}
      >
        <Heart
          className={cn(
            "size-4 transition-[transform,fill,color] duration-200",
            saved && "fill-primary text-primary scale-110",
          )}
        />
      </Button>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-lg font-semibold tabular-nums tracking-tight">
          {formatNaira(property.annualRent)}
          <span className="ml-1 text-xs font-normal text-muted-foreground">
            {rentPeriodLabel(property.rentFrequency)}
          </span>
        </p>
        <Link
          to="/properties/$id"
          params={{ id: property.id }}
          className="break-words font-display text-xl font-medium leading-snug tracking-tight transition-colors duration-150 hover:text-primary"
        >
          {property.title}
        </Link>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">
            {formatPlace(property.area, property.city) || "Not set"}
          </span>
        </p>
        <p className="text-xs text-muted-foreground">
          {propertyTypeLabel(property.type)} · {bedsLabel(property.bedrooms)} · {property.bathrooms} bath
          {unitsLabel ? ` · ${unitsLabel}` : null}
        </p>
        {contactName ? (
          <div className="mt-auto flex min-w-0 items-center gap-1.5 pt-2">
            <span className="flex min-w-0 items-center gap-2">
              {contact?.avatarUrl ? (
                <img src={contact.avatarUrl} alt="" width={24} height={24} loading="lazy" decoding="async" className="size-6 rounded-full object-cover" />
              ) : null}
              <span className="truncate text-xs text-muted-foreground">{contactName}</span>
            </span>
            <span className="flex items-center gap-1">
              {contact?.identityVerified ? <IdentityVerifiedBadge compact /> : null}
              <FanectoVerifiedBadge
                user={
                  provider ??
                  (contact
                    ? {
                        role: contact.role === "agent" ? "agent" : "landlord",
                        fanectoVerified: contact.fanectoVerified,
                      }
                    : null)
                }
                compact
              />
            </span>
          </div>
        ) : null}
      </div>
    </article>
  );
}
