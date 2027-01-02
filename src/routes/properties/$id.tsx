import { Loading } from "@/components/fanecto/loading";
import { PropertySkeleton } from "@/components/fanecto/page-loading";
import { ProviderLink } from "@/components/fanecto/provider-profile";
import { formatFeeRange } from "@/lib/fanecto/inspector-onboarding";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { z } from "zod";
import { Flag, Heart, MessageSquare, Share2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { isApiError } from "@/api/errors";
import { listInspectors, type DirectoryInspector } from "@/api/services/profiles";
import { getProperty, toProperty } from "@/api/services/properties";
import { ErrorState } from "@/components/fanecto/empty-state";
import { PropertyTourVideo } from "@/components/fanecto/video-upload";
import { FanectoVerifiedBadge, IdentityVerifiedBadge, InspectedBadge } from "@/components/fanecto/badges";
import { canProposeOnListing, inquiryGoesToAgent, inquiryMessageLabel, inquiryPeerNoun, listingContact } from "@/lib/fanecto/property-management";
import { ProposeAgreementButton } from "@/components/fanecto/propose-agreement-dialog";
import { PropertyMap } from "@/components/fanecto/property-map";
import { Stars } from "@/components/fanecto/stars";
import { SmartShell } from "@/components/layout/smart-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ROLE_HOME } from "@/lib/fanecto/constants";
import {
  bedsLabel,
  formatDate,
  formatNaira,
  formatPlace,
  inspectionSplit,
  rentPeriodLabel,
  propertyTypeLabel,
  unitsAvailabilityLabel,
} from "@/lib/fanecto/format";
import { forgetProperty, rememberProperty, useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import {
  selectInspectorStats,
  sortInspectors,
  type SortMode,
} from "@/lib/fanecto/inspector-stats";
import { INSPECTION_DISCLAIMER, type Property } from "@/lib/fanecto/types";
import { ListingPhoto } from "@/components/fanecto/listing-photo";
import { listingGalleryPhotos, listingImageUrl } from "@/lib/fanecto/listing-image";
import { cn } from "@/lib/utils";
import { ReportDisputeDialog } from "@/components/fanecto/report-dispute";
import { usePlatformConfig } from "@/lib/fanecto/use-platform-config";
import { formatPlatformFeeLabel } from "@/lib/fanecto/platform-config";
import { loadListingSeo, listingSeo } from "@/lib/seo/listings";
import { seoHead } from "@/lib/seo/site";


function propertyBackFallback(role?: string) {
  switch (role) {
    case "inspector":
      return "/inspector/inspections";
    case "landlord":
      return "/landlord/properties";
    case "agent":
      return "/agent/properties";
    case "admin":
      return "/admin/properties";
    default:
      return "/properties";
  }
}

function PropertyBackLink() {
  const navigate = useNavigate();
  const router = useRouter();
  const user = useCurrentFanectoUser();
  const search = Route.useSearch();
  const from = typeof search.from === "string" && search.from.startsWith("/") ? search.from : undefined;
  const fallback = propertyBackFallback(user?.role);

  const label =
    from?.includes("/inspector/inspections")
      ? "← Inspection"
      : from?.includes("/inspections")
        ? "← Inspection"
        : from?.includes("/saved")
          ? "← Saved"
          : from?.includes("/landlord")
            ? "← Listings"
            : from?.includes("/agent")
              ? "← Listings"
              : from?.includes("/messages")
                ? "← Messages"
                : from === "/properties" || from?.startsWith("/properties?")
                  ? "← All homes"
                  : "← Back";

  return (
    <button
      type="button"
      onClick={() => {
        // 1) Explicit origin from entry point (most reliable across roles)
        if (from) {
          void navigate({ to: from });
          return;
        }
        // 2) Real router/browser history (Find Home → Property → Back → All Homes)
        try {
          if (router.history.canGoBack?.()) {
            router.history.back();
            return;
          }
        } catch {
          /* ignore */
        }
        if (typeof window !== "undefined" && window.history.length > 1) {
          window.history.back();
          return;
        }
        // 3) Role-safe fallback for direct URL entry
        void navigate({ to: fallback });
      }}
      className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      {label}
    </button>
  );
}

const propertySearchSchema = z.object({
  from: z.string().optional(),
  inspect: z.string().optional(),
  i: z.string().optional(),
});

export const Route = createFileRoute("/properties/$id")({
  component: PropertyDetailPage,
  validateSearch: propertySearchSchema,
  loader: ({ params, abortController }) => loadListingSeo(params.id, abortController.signal),
  head: ({ params, loaderData }) => seoHead(loaderData ?? listingSeo(params.id, null)),
});

function PropertyDetailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [fetched, setFetched] = useState<Property | null>(null);
  const [fetchState, setFetchState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [fetchError, setFetchError] = useState<string | null>(null);
  const cachedProperty = useFanecto((s) => s.properties.find((row) => row.id === id) ?? null);
  const property = fetched ?? cachedProperty;
  const [inspectorsPool, setInspectorsPool] = useState<DirectoryInspector[]>([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [directoryError, setDirectoryError] = useState<string | null>(null);
  const [directoryRetry, retryDirectory] = useState(0);
  const [sortMode, setSortMode] = useState<SortMode>("recommended");
  const list = useMemo(() => {
    const stats = new Map(
      inspectorsPool.map((u) => [u.id, selectInspectorStats(u, [], [])]),
    );
    return sortInspectors(
      inspectorsPool,
      sortMode,
      stats,
      property?.area,
      property?.city,
    );
  }, [inspectorsPool, sortMode, property?.area, property?.city]);
  const saved = useFanecto((s) => s.savedIds.includes(id));
  const toggleSave = useFanecto((s) => s.toggleSave);
  const user = useCurrentFanectoUser();
  const startRentalConversation = useFanecto((s) => s.startRentalConversation);
  const bookAndPayInspection = useFanecto((s) => s.bookAndPayInspection);
  const startInspectionInquiry = useFanecto((s) => s.startInspectionInquiry);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [inspectOpen, setInspectOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [inspectorId, setInspectorId] = useState<string | null>(null);
  const [messaging, setMessaging] = useState(false);
  const feeLabel = formatPlatformFeeLabel(usePlatformConfig().platformFeePct);
  const searchParams = Route.useSearch();

  useEffect(() => {
    let cancelled = false;
    const cached = useFanecto.getState().properties.find((row) => row.id === id) ?? null;
    setFetched(cached);
    setFetchState(cached ? "ready" : "loading");
    setFetchError(null);
    getProperty(id)
      .then((dto) => {
        if (cancelled) return;
        const row = toProperty(dto);
        rememberProperty(row);
        setFetched(row);
        setFetchState("ready");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (isApiError(err) && err.kind === "not_found") {
          forgetProperty(id);
          setFetched(null);
          setFetchState("missing");
          return;
        }
        setFetchError(isApiError(err) ? err.message : "We couldn’t load this home.");
        setFetchState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (searchParams.inspect === "1") {
      setInspectOpen(true);
      if (searchParams.i) setInspectorId(searchParams.i);
    }
  }, [searchParams.inspect, searchParams.i]);

  useEffect(() => {
    if (!inspectOpen || !user || !["student", "seeker", "admin"].includes(user.role)) return;
    let cancelled = false;
    setDirectoryLoading(true);
    setDirectoryError(null);
    setInspectorsPool([]);
    listInspectors().then(rows => { if (!cancelled) setInspectorsPool(rows); })
      .catch(err => { if (!cancelled) setDirectoryError(isApiError(err) ? err.message : "Could not load inspectors."); })
      .finally(() => { if (!cancelled) setDirectoryLoading(false); });
    return () => { cancelled = true; };
  }, [inspectOpen, user?.id, user?.role, directoryRetry]);

  if (fetchState === "loading") {
    return (
      <SmartShell allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}>
        <div role="status" aria-label="Loading property" aria-busy="true"><PropertySkeleton /></div>
      </SmartShell>
    );
  }

  if (fetchState === "error") {
    return (
      <SmartShell allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}>
        <div className="mx-auto max-w-lg px-4 py-20">
          <ErrorState
            title="Couldn’t load this home"
            body={fetchError ?? "Try again."}
            onRetry={() => {
              setFetchState("loading");
              getProperty(id)
                .then((dto) => {
                  const row = toProperty(dto);
                  rememberProperty(row);
                  setFetched(row);
                  setFetchState("ready");
                })
                .catch((err: unknown) => {
                  if (isApiError(err) && err.kind === "not_found") {
                    forgetProperty(id);
                    setFetched(null);
                    setFetchState("missing");
                    return;
                  }
                  setFetchError(isApiError(err) ? err.message : "We couldn’t load this home.");
                  setFetchState("error");
                });
            }}
          />
        </div>
      </SmartShell>
    );
  }

  if (fetchState === "missing" || !property) {
    return (
      <SmartShell allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}>
        <div className="mx-auto max-w-lg px-4 py-20">
          <h1 className="font-display text-3xl">This home isn’t available</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            It may be a draft, unpublished, rented, or removed. Search only shows homes that are live.
          </p>
          <Button asChild className="mt-4">
            <Link to="/properties">Browse homes</Link>
          </Button>
        </div>
      </SmartShell>
    );
  }

  const listing = property;
  const available = listing.status === "published";
  const gallery = listingGalleryPhotos(listing);
  const selectedInspector = list.find((i) => i.id === inspectorId);
  const unitsLabel = unitsAvailabilityLabel(listing);
  const inquiryLabel = inquiryMessageLabel(listing);
  const inquiryNoun = inquiryPeerNoun(listing);
  const contact = listingContact(listing);
  const isInquiryRecipient = Boolean(
    user && (user.id === listing.inquiryUserId || user.id === listing.agentId || user.id === listing.landlordId),
  );

  function requireSeeker(action: () => void) {
    if (!user) {
      toast.message("Sign in as a student or apartment seeker to continue.");
      void navigate({ to: "/login" });
      return;
    }
    if (user.role !== "student" && user.role !== "seeker") {
      toast.message("Switch to a student or seeker persona for this journey.");
      return;
    }
    action();
  }

  async function messageLandlord() {
    if (!user) {
      toast.message(`Sign in to message the ${inquiryNoun}.`);
      void navigate({ to: "/login" });
      return;
    }
    setMessaging(true);
    try {
      const r = await startRentalConversation(listing.id);
      if (!r.ok || !r.conversationId) {
        toast.error(r.error ?? "Could not open a conversation.");
        return;
      }
      toast.message(`Chat opened. You can message the ${inquiryNoun} before booking an inspection.`);
      const conversationId = r.conversationId;
      if (user.role === "landlord") {
        void navigate({ to: "/landlord/messages", search: { c: conversationId } });
      } else if (user.role === "agent") {
        void navigate({ to: "/agent/messages", search: { c: conversationId } });
      } else if (user.role === "inspector") {
        void navigate({ to: "/inspector/messages", search: { c: conversationId } });
      } else {
        void navigate({ to: "/messages", search: { c: conversationId } });
      }
    } finally {
      setMessaging(false);
    }
  }

  return (
    <SmartShell allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <PropertyBackLink />

        <div className="mt-4 lg:hidden">
          <button type="button" onClick={() => setLightbox(true)} className="block w-full overflow-hidden rounded-3xl">
            {gallery[active] ?? gallery[0] ? (
              <ListingPhoto
                photo={gallery[active] ?? gallery[0]}
                alt={property.title}
                size="medium"
                priority
                sizes="100vw"
                width={1280}
                height={800}
                className="media aspect-[4/3] h-64 w-full object-cover sm:h-80"
              />
            ) : (
              <div className="flex h-64 w-full items-center justify-center bg-secondary text-sm text-muted-foreground sm:h-80">
                No photo yet
              </div>
            )}
          </button>
          {gallery.length > 1 ? (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {gallery.map((photo, i) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActive(i)}
                  className="flex min-h-11 min-w-11 shrink-0 items-center justify-center"
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={i === active}
                >
                  <ListingPhoto
                    photo={photo}
                    alt=""
                    size="thumb"
                    sizes="64px"
                    width={64}
                    height={64}
                    className={cn(
                      "media size-16 rounded-lg object-cover transition-opacity duration-150",
                      i === active ? "ring-2 ring-primary" : "opacity-70",
                    )}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <div className="mt-4 hidden grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl lg:grid">
          {gallery.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => {
                setActive(i);
                setLightbox(true);
              }}
              className={cn("relative min-h-28 overflow-hidden", i === 0 ? "col-span-2 row-span-2 min-h-80" : "")}
            >
              <ListingPhoto
                photo={photo}
                alt={i === 0 ? property.title : ""}
                size="medium"
                priority={i === 0}
                sizes={i === 0 ? "(max-width: 1024px) 100vw, 50vw" : "25vw"}
                width={i === 0 ? 1280 : 640}
                height={i === 0 ? 800 : 400}
                className="media h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
              />
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]">
          <div>
            <div className="flex flex-wrap gap-2">
              <InspectedBadge inspected={property.inspected} />
              {property.agentManaged ? (
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">
                  Agent-Managed
                </span>
              ) : null}
              {!available ? (
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">
                  {property.status === "rented" ? "Rented" : "Unavailable"}
                </span>
              ) : null}
            </div>
            <h1 className="mt-3 font-display text-3xl font-medium tracking-tight sm:text-4xl">{property.title}</h1>
            <p className="mt-2 text-muted-foreground">
              {formatPlace(property.area, property.city)
                ? `${formatPlace(property.area, property.city)} · `
                : ""}
              {propertyTypeLabel(property.type)} · {bedsLabel(property.bedrooms)} ·{" "}
              {property.bathrooms} bath
              {property.toilets > 0
                ? ` · ${property.toilets} ${property.toilets === 1 ? "toilet" : "toilets"}`
                : ""}
              {property.furnished === "furnished"
                ? " · Furnished"
                : property.furnished === "semi-furnished"
                  ? " · Semi-furnished"
                  : ""}
            </p>
            {unitsLabel ? <p className="mt-1 text-sm text-muted-foreground">{unitsLabel}</p> : null}
            <p className="mt-4 text-3xl font-semibold tabular-nums">
              {formatNaira(property.annualRent)}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {rentPeriodLabel(property.rentFrequency)}
              </span>
            </p>
            {property.serviceCharge ? (
              <p className="text-sm text-muted-foreground">Service charge {formatNaira(property.serviceCharge)} / year</p>
            ) : null}
            {property.videoUrl ? <PropertyTourVideo url={property.videoUrl} className="mt-6" /> : null}

            <div className="mt-8 space-y-3 text-[15px] leading-relaxed text-foreground/90">
              {property.description.split("\n").map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <PropertyMap
              className="mt-8"
              latitude={property.latitude}
              longitude={property.longitude}
              address={property.addressHint}
              formattedAddress={property.formattedAddress}
              area={property.area}
              city={property.city}
            />

            <h2 className="mt-10 font-display text-2xl">Amenities</h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
              {property.amenities.map((a) => (
                <li key={a} className="rounded-lg bg-card px-3 py-2 shadow-[var(--shadow-border)]">
                  {a}
                </li>
              ))}
            </ul>

            <h2 className="mt-10 font-display text-2xl">Who is listing this</h2>
            {property.agentManaged && property.managingAgent ? (
              <div className="mt-3 flex items-center gap-3 rounded-2xl border bg-card p-4">
                {property.managingAgent.avatarUrl ? (
                  <img src={property.managingAgent.avatarUrl} alt="" width={48} height={48} loading="lazy" decoding="async" className="size-12 rounded-full object-cover" />
                ) : null}
                <div className="min-w-0">
                  <p className="flex min-w-0 items-center gap-1.5 font-medium"><span className="min-w-0 break-words">{property.managingAgent.displayName}</span><FanectoVerifiedBadge user={{ role: "agent", fanectoVerified: property.managingAgent.fanectoVerified }} compact /></p>
                  <p className="text-xs text-muted-foreground">Managing agent</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {property.managingAgent.identityVerified ? <IdentityVerifiedBadge compact /> : null}
                  </div>
                </div>
              </div>
            ) : null}
            {contact && !property.agentManaged ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Enquiries go to {contact.displayName}
                {inquiryGoesToAgent(property) ? " (agent)" : " (landlord)"}.
              </p>
            ) : null}
            {user ? Array.from(new Set([property.managingAgent?.id, property.agentId, property.landlordId])).map(personId=>personId && (
              <ProviderLink key={personId} id={personId} from={`/properties/${property.id}`}/>
            )) : <Link to="/login" className="text-sm text-primary">Sign in to view provider profiles</Link>}

            {property.inspected && property.lastInspectedAt ? (
              <p className="mt-8 text-xs text-muted-foreground">
                Last physical inspection {formatDate(property.lastInspectedAt)}. {INSPECTION_DISCLAIMER}
              </p>
            ) : (
              <p className="mt-8 text-xs text-muted-foreground">
                This home has not been inspected through Fanecto yet. Inspection confirms physical condition, not legal
                ownership.
              </p>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Card className="p-5">
              {unitsLabel ? <p className="text-sm font-medium">{unitsLabel}</p> : null}
              {property.availableFrom ? (
                <p className={cn("text-sm text-muted-foreground", unitsLabel && "mt-1")}>
                  Available from {formatDate(property.availableFrom)}
                </p>
              ) : null}
              {!available ? (
                <p className="mt-3 text-sm">This listing is no longer available for new applications.</p>
              ) : (
                <div className="mt-4 flex flex-col gap-2">
                  <Button
                    onClick={() =>
                      requireSeeker(() => {
                        setInspectOpen(true);
                      })
                    }
                  >
                    Book an inspection
                  </Button>
                  {isInquiryRecipient ? null : (
                    <Button variant="outline" disabled={messaging} onClick={() => void messageLandlord()}>
                      <MessageSquare className="size-4" />
                      {messaging ? "Opening chat…" : inquiryLabel}
                    </Button>
                  )}
                  {user?.role === "agent" && canProposeOnListing(listing, user.id, user.role) ? (
                    <ProposeAgreementButton
                      propertyId={listing.id}
                      landlordId={listing.landlordId}
                      label="Send proposal"
                      variant="outline"
                    />
                  ) : null}
                  <Button variant="charcoal" onClick={() => requireSeeker(() => setPayOpen(true))}>
                    Pay rent
                  </Button>
                </div>
              )}
              <div className="mt-4 flex gap-2">
                <Button variant="ghost" size="icon" aria-label="Save" onClick={() => toggleSave(property.id)}>
                  <Heart className={cn("size-4", saved && "fill-primary text-primary")} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Share"
                  onClick={() => {
                    void navigator.clipboard?.writeText(window.location.href);
                    toast.success("Link copied");
                  }}
                >
                  <Share2 className="size-4" />
                </Button>
                <Button variant="ghost" size="icon" aria-label="Report" onClick={() => setReportOpen(true)}>
                  <Flag className="size-4" />
                </Button>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                The tenant pays rent plus a {feeLabel} fee. Refundable caution fees are not subject to the {feeLabel} platform fee.
              </p>
            </Card>
          </aside>
        </div>
      </div>

      <Dialog open={inspectOpen} onOpenChange={setInspectOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Book a physical inspection</DialogTitle>
            <DialogDescription>
              Choose an inspector and start a conversation. Discuss timing, the inspection fee and any transport cost.
              The inspector will send a formal quote — you only pay after you accept it. Payment does not grant property
              access; the landlord or authorised agent must still approve the visit.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground" htmlFor="insp-sort">
              Sort
            </label>
            <select
              id="insp-sort"
              className="h-9 flex-1 rounded-lg border border-border bg-background px-2 text-sm"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
            >
              <option value="recommended">Recommended</option>
              <option value="highest_rated">Highest rated</option>
              <option value="most_experienced">Most experienced</option>
            </select>
          </div>
          {directoryError ? (
            <div role="alert" className="space-y-2"><p>{directoryError}</p><Button variant="outline" onClick={() => retryDirectory(n => n + 1)}>Try again</Button></div>
          ) : directoryLoading ? <Loading /> : list.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
              No inspectors are accepting new requests right now. Check back soon.
            </p>
          ) : (
            <ul className="space-y-3">
              {list.map((ins) => (
                <li key={ins.id}>
                  <button
                    type="button"
                    onClick={() => setInspectorId(ins.id)}
                    className={cn(
                      "w-full rounded-xl border p-3 text-left transition-colors",
                      inspectorId === ins.id ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/40",
                    )}
                  >
                    {inspectorId === ins.id ? (
                      <span className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">
                        Selected
                      </span>
                    ) : null}
                    <div className="flex items-start gap-3">
                      <img
                        src={ins.avatar}
                        alt=""
                        className="size-11 shrink-0 rounded-full object-cover ring-1 ring-border"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="min-w-0 break-words font-medium">{ins.displayName}</span>
                          <FanectoVerifiedBadge user={ins} compact passive />
                        </div>
                        <InspectorCardMeta inspector={ins} />
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {selectedInspector ? (
            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              <Button
                asChild
                variant="outline"
                size="sm"
              >
                <Link
                  to="/people/$id"
                  params={{ id: selectedInspector.id }}
                  search={{ from: `/properties/${property.id}?inspect=1&i=${selectedInspector.id}` }}
                >
                  View profile
                </Link>
              </Button>
              <Button
                size="sm"
                onClick={async () => {
                  const bookingId = selectedInspector.id;
                  const res = await startInspectionInquiry(property.id, bookingId, selectedInspector);
                  if (!res.ok) {
                    toast.error(res.error ?? "Could not request inspection");
                    return;
                  }
                  setInspectOpen(false);
                  toast.success("Request sent. The inspector will send a quote with the fee and transport cost. Chat opens after you pay.");
                  if (res.conversationId) {
                    void navigate({ to: "/messages", search: { c: res.conversationId } });
                    return;
                  }
                  void navigate({
                    to: "/inspections",
                    search: res.inspectionId ? { id: res.inspectionId } : {},
                  });
                }}
              >
                Request inspection
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pay rent</DialogTitle>
            <DialogDescription>
              Pay securely through Fanecto. Request a rental agreement in chat or review an existing request before paying.
            </DialogDescription>
          </DialogHeader>
          <Button asChild><Link to="/payments">Review rent requests</Link></Button>
          <Button variant="outline" disabled={messaging} onClick={()=>void messageLandlord()}>{inquiryLabel}</Button>
        </DialogContent>
      </Dialog>

      <ReportDisputeDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        context={{
          type: "report",
          category: "listing_inaccurate",
          propertyId: property.id,
          againstUserId: property.landlordId,
          subject: `Report ${property.title}`,
        }}
      />

      <Dialog open={lightbox} onOpenChange={setLightbox}>
        <DialogContent className="max-w-4xl border-0 bg-charcoal p-2 text-card sm:rounded-2xl">
          <DialogHeader className="sr-only">
            <DialogTitle>Photo</DialogTitle>
          </DialogHeader>
          {gallery[active] ? (
            <img
              src={listingImageUrl(gallery[active], "medium")}
              alt=""
              className="max-h-[80vh] w-full rounded-xl object-contain"
            />
          ) : null}
          {gallery.length > 1 ? (
            <div className="flex justify-between gap-2 px-2 pb-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setActive((i) => (i === 0 ? gallery.length - 1 : i - 1))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setActive((i) => (i + 1) % gallery.length)}
              >
                Next
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {available ? (
        <div className="sticky bottom-0 z-20 border-t border-border bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => requireSeeker(() => setInspectOpen(true))}>
              Inspect
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => requireSeeker(() => setPayOpen(true))}>
              Pay rent
            </Button>
          </div>
        </div>
      ) : null}
    </SmartShell>
  );
}


function InspectorCardMeta({
  inspector,
}: {
  inspector: DirectoryInspector;
}) {
  const stats = selectInspectorStats(inspector, [], []);
  return (
    <>
      <div className="mt-0.5">
        {stats.hasReviews && stats.averageRating != null ? (
          <Stars value={stats.averageRating} count={stats.reviewCount} />
        ) : (
          <span className="text-xs text-muted-foreground">No reviews yet</span>
        )}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {stats.isNew
          ? "New to Fanecto"
          : `${stats.completedCount} completed inspection${stats.completedCount === 1 ? "" : "s"}`}
        {stats.serviceAreas.length
          ? ` · ${stats.serviceAreas.slice(0, 3).join(", ")}${stats.serviceAreas.length > 3 ? ` +${stats.serviceAreas.length - 3}` : ""}`
          : ""}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {formatFeeRange(inspector)
          ? `Typical fee: ${formatFeeRange(inspector)}`
          : "Fee discussed before booking"}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Final fee and transport are agreed in chat, then confirmed on a payment request.
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{inspector.directoryStatus === "open" ? "Open for inspection requests" : "Availability not set — confirm timing with inspector"}</p>
    </>
  );
}

