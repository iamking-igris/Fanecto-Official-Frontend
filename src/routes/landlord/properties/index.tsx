import { Loading } from "@/components/fanecto/loading";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { EmptyState, ErrorState } from "@/components/fanecto/empty-state";
import { ListingActions } from "@/components/fanecto/listing-actions";
import { ProposeAgreementButton } from "@/components/fanecto/propose-agreement-dialog";
import { canProposeOnListing } from "@/lib/fanecto/property-management";
import { PageHeader } from "@/components/fanecto/page-header";
import { PropertyPill } from "@/components/fanecto/status-pill";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { ListingPhoto } from "@/components/fanecto/listing-photo";
import { listingCoverPhoto } from "@/lib/fanecto/listing-image";
import { formatDate, formatNaira, formatPlace, listingCoverUrl, rentPeriodLabel } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { Property, PropertyStatus } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/landlord/properties/")({ component: Page });

const FILTERS: { id: "all" | PropertyStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "draft", label: "Draft" },
  { id: "published", label: "Live" },
  { id: "unpublished", label: "Unpublished" },
  { id: "rented", label: "Rented" },
];

function Page() {
  return (
    <RoleGate allow={["landlord"]}>
      <View />
    </RoleGate>
  );
}

function View() {
  const user = useCurrentFanectoUser();
  const loadMyProperties = useFanecto((s) => s.loadMyProperties);
  const loader = useFanecto((s) => s.loaders.myProperties);
  const rows = useFanecto((s) =>
    s.properties.filter(
      (property) => property.landlordId === user?.id && property.status !== "deleted",
    ),
  );
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  useEffect(() => {
    void loadMyProperties();
  }, [loadMyProperties]);

  const visible = filter === "all" ? rows : rows.filter((property) => property.status === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Inventory"
        title="Your listings"
        description="Drafts, live homes, unpublished listings, and rented ones. Students only see what is live."
        actions={
          <Button asChild className="h-11">
            <Link to="/landlord/properties/new">New listing</Link>
          </Button>
        }
      />

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FILTERS.map((item) => {
          const count = item.id === "all" ? rows.length : rows.filter((property) => property.status === item.id).length;
          const selected = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                "h-11 shrink-0 rounded-full px-4 text-sm font-medium",
                selected ? "bg-primary text-primary-foreground" : "bg-card text-foreground shadow-[var(--shadow-border)]",
              )}
            >
              {item.label}
              <span className={cn("ml-1.5 tabular-nums", selected ? "text-primary-foreground/80" : "text-muted-foreground")}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {(!loader.loaded && !loader.error) && rows.length === 0 ? (
        <Loading kind="rows"/>
      ) : loader.error && rows.length === 0 ? (
        <ErrorState body={loader.error} onRetry={() => void loadMyProperties({ force: true })} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No listings yet."
          body="Add a home. It starts as a draft until you publish it."
          action={
            <Button asChild className="h-11">
              <Link to="/landlord/properties/new">List a property</Link>
            </Button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState title="Nothing in this tab." body="Try another status, or list a new home." />
      ) : (
        <ul className="space-y-3">
          {visible.map((property) => (
            <ListingRow key={property.id} property={property} />
          ))}
        </ul>
      )}
      {loader.error && rows.length > 0 ? (
        <p className="text-sm text-destructive">{loader.error}</p>
      ) : null}
    </div>
  );
}

function ListingRow({ property }: { property: Property }) {
  const user = useCurrentFanectoUser();
  const cover = listingCoverUrl(property);
  const place = formatPlace(property.area, property.city || property.state) || "Not set";
  return (
    <li className="surface space-y-3 p-4">
      <div className="flex gap-3">
        {cover ? (
          <ListingPhoto
            photo={listingCoverPhoto(property) ?? { url: cover }}
            alt=""
            size="thumb"
            sizes="96px"
            width={96}
            height={96}
            className="size-20 shrink-0 rounded-lg object-cover sm:size-24"
          />
        ) : (
          <div className="flex size-20 shrink-0 items-center justify-center rounded-lg bg-secondary px-2 text-center text-xs text-muted-foreground sm:size-24">
            No photo
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <Link
              to="/landlord/properties/$id"
              params={{ id: property.id }}
              className="font-medium leading-snug hover:text-primary"
            >
              {property.title}
            </Link>
            <PropertyPill status={property.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{place}</p>
          <p className="mt-1 text-sm font-semibold tabular-nums">
            {formatNaira(property.annualRent)}
            <span className="ml-1 text-xs font-normal text-muted-foreground">
              {rentPeriodLabel(property.rentFrequency)}
            </span>
          </p>
        </div>
      </div>
      {property.status === "rented" ? (
        <p className="text-sm text-muted-foreground">
          Rented{property.rentedAt ? ` ${formatDate(property.rentedAt)}` : ""}. Hidden from students until you relist it.
        </p>
      ) : null}
      <ListingActions property={property} />
      {canProposeOnListing(property, user?.id) ? (
        <ProposeAgreementButton propertyId={property.id} label="Propose Agreement" />
      ) : null}
    </li>
  );
}
