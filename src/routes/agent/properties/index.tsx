import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, ShieldCheck, Clock3 } from "lucide-react";
import { z } from "zod";
import { useEffect, useState } from "react";
import { ListingEditor } from "@/components/fanecto/listing-editor";
import { EmptyState, ErrorState } from "@/components/fanecto/empty-state";
import { ListingActions } from "@/components/fanecto/listing-actions";
import { Loading } from "@/components/fanecto/loading";
import { PageHeader } from "@/components/fanecto/page-header";
import { PropertyPill } from "@/components/fanecto/status-pill";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { ListingPhoto } from "@/components/fanecto/listing-photo";
import { listingCoverPhoto } from "@/lib/fanecto/listing-image";
import { formatNaira, formatPlace, listingCoverUrl } from "@/lib/fanecto/format";
import { canProposeOnListing, isAgentInventoryListing, listingKindLabel } from "@/lib/fanecto/property-management";
import { ProposeAgreementButton } from "@/components/fanecto/propose-agreement-dialog";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { Property } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/agent/properties/")({
  validateSearch: z.object({ edit: z.string().optional() }),
  component: () => (
    <RoleGate allow={["agent"]}>
      <View />
    </RoleGate>
  ),
});

const FILTERS = [
  { id: "all", label: "All" },
  { id: "managed", label: "Managed" },
  { id: "owned", label: "My Listings" },
] as const;

function View() {
  const user = useCurrentFanectoUser();
  const loadMyProperties = useFanecto((s) => s.loadMyProperties);
  const loader = useFanecto((s) => s.loaders.myProperties);
  const rows = useFanecto((s) =>
    s.properties.filter((p) => user?.id && isAgentInventoryListing(p, user.id) && p.status !== "deleted"),
  );
  const { edit } = Route.useSearch();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  useEffect(() => {
    void loadMyProperties();
  }, [loadMyProperties]);

  if (edit) return <ListingEditor propertyId={edit} />;

  const visible = rows.filter((property) => {
    if (filter === "managed") return property.listingKind === "managed" || (property.agentManaged && property.landlordId !== user?.id);
    if (filter === "owned") return property.listingKind === "owned" || property.landlordId === user?.id;
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Inventory"
        title="Your listings"
        description="Manage your own properties and landlord assignments. The property owner completes authority verification."
        actions={<Button asChild><Link to="/agent/properties/new">New listing draft</Link></Button>}
      />

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FILTERS.map((item) => {
          const count =
            item.id === "all"
              ? rows.length
              : rows.filter((property) =>
                  item.id === "managed"
                    ? property.listingKind === "managed" || (property.agentManaged && property.landlordId !== user?.id)
                    : property.listingKind === "owned" || property.landlordId === user?.id,
                ).length;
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

      {!loader.loaded && !loader.error && rows.length === 0 ? (
        <Loading kind="rows" />
      ) : loader.error && rows.length === 0 ? (
        <ErrorState body={loader.error} onRetry={() => void loadMyProperties({ force: true })} />
      ) : rows.length === 0 ? (
        <EmptyState title="No listings yet." body="Create a listing, or accept a management agreement to see handed-over homes here." />
      ) : visible.length === 0 ? (
        <EmptyState title="Nothing in this tab." body="Try All to see every listing you posted or manage." />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {visible.map((property) => (
            <AgentListingRow key={property.id} property={property} />
          ))}
        </ul>
      )}
    </div>
  );
}

function AgentListingRow({ property }: { property: Property }) {
  const user = useCurrentFanectoUser();
  const cover = listingCoverUrl(property);
  const kind = listingKindLabel(property) ?? (property.landlordId && property.agentId === property.landlordId ? "Your Listing" : property.agentManaged ? "Managed" : "Your Listing");
  const landlordName = property.management?.landlord?.displayName ?? property.landlord?.displayName;
  const agreementId = property.management?.id;
  return (
    <li className="surface space-y-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {cover ? (
            <ListingPhoto
              photo={listingCoverPhoto(property) ?? { url: cover }}
              alt=""
              size="thumb"
              sizes="80px"
              width={80}
              height={80}
              className="size-20 shrink-0 rounded-xl object-cover"
            />
          ) : <div className="grid size-20 shrink-0 place-items-center rounded-xl bg-secondary text-muted-foreground"><Building2 className="size-7" /></div>}
          <div className="min-w-0">
            <Link to="/properties/$id" params={{ id: property.id }} className="font-medium hover:text-primary">
              {property.title}
            </Link>
            <p className="text-xs text-muted-foreground">
              {formatPlace(property.area, property.city) || property.area} · {formatNaira(property.annualRent)}
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium">{kind}</span>
              {kind === "Managed" && landlordName ? (
                <span className="text-xs text-muted-foreground">Landlord {landlordName}</span>
              ) : null}
              {property.management?.status ? (
                <span className="text-xs capitalize text-muted-foreground">
                  {property.management.status}
                  {property.management.commission != null ? ` · ${property.management.commission}%` : ""}
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <PropertyPill status={property.status} />
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-secondary/50 px-3 py-2 text-xs">
        {property.ownerAuthorityApproved ? <ShieldCheck className="size-4 text-emerald-700 dark:text-emerald-400" /> : <Clock3 className="size-4 text-muted-foreground" />}
        <span className={cn("font-medium", property.ownerAuthorityApproved && "text-emerald-700 dark:text-emerald-400")}>{property.ownerAuthorityApproved === true ? kind === "Managed" ? "Verified by landlord" : "Property authority approved" : property.ownerAuthorityApproved === false ? kind === "Managed" ? "Awaiting landlord approval" : "Your property verification required" : "Authority status unavailable"}</span>
      </div>
      <div className="flex flex-wrap gap-2 border-t pt-3">
        <ListingActions property={property} />
        {agreementId ? (
          <Button asChild size="sm" variant="outline" className="h-11">
            <Link to="/agent/agreements/$id" params={{ id: agreementId }}>
              View agreement
            </Link>
          </Button>
        ) : null}
        {canProposeOnListing(property, user?.id, user?.role) ? (
          <ProposeAgreementButton
            propertyId={property.id}
            landlordId={property.landlordId}
            label="Send proposal"
          />
        ) : null}
      </div>
    </li>
  );
}
