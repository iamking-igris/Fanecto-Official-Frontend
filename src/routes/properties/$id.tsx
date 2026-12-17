import { formatFeeRange } from "@/lib/fanecto/inspector-onboarding";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { z } from "zod";
import { Flag, Heart, MessageSquare, Share2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { isApiError } from "@/api/errors";
import { getProperty, toProperty } from "@/api/services/properties";
import { ErrorState } from "@/components/fanecto/empty-state";
import { FanectoVerifiedBadge, IdentityVerifiedBadge, InspectedBadge } from "@/components/fanecto/badges";
import { CheckoutPanel } from "@/components/fanecto/checkout-panel";
import { PropertyMap } from "@/components/fanecto/property-map";
import { Stars } from "@/components/fanecto/stars";
import { SmartShell } from "@/components/layout/smart-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ROLE_HOME } from "@/lib/fanecto/constants";
import {
  bedsLabel,
  formatDate,
  formatNaira,
  inspectionSplit,
  rentPeriodLabel,
  propertyTypeLabel,
  rentalFee,
  rentalTotal,
  unitsAvailabilityLabel,
} from "@/lib/fanecto/format";
import { forgetProperty, rememberProperty, useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import {
  selectInspectorStats,
  sortInspectors,
  type SortMode,
} from "@/lib/fanecto/inspector-stats";
import { INSPECTION_DISCLAIMER, type Property } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";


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
      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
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
});

function PropertyDetailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [fetched, setFetched] = useState<Property | null>(null);
  const [fetchState, setFetchState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [fetchError, setFetchError] = useState<string | null>(null);
  const property = fetched;
  const landlord = useFanecto((s) => s.users.find((u) => u.id === property?.landlordId));
  const agent = useFanecto((s) => s.users.find((u) => u.id === property?.agentId));
  const provider = agent ?? landlord;
  const reviews = useFanecto((s) => s.reviews.filter((r) => r.targetUserId === provider?.id && r.status === "visible"));
  const inspectionsAll = useFanecto((s) => s.inspections);
  const reviewsAll = useFanecto((s) => s.reviews);
  const inspectorsPool = useFanecto((s) => {
    const active = s.users.filter((u) => u.role === "inspector" && u.accountStatus === "active");
    const area = property?.area ?? "";
    const city = property?.city ?? "";
    const local = active.filter(
      (u) =>
        (u.serviceAreas?.length
          ? u.serviceAreas.some(
              (a) =>
                a.toLowerCase().includes(area.toLowerCase()) ||
                area.toLowerCase().includes(a.toLowerCase()),
            )
          : false) ||
        u.city === city ||
        !u.serviceAreas?.length,
    );
    return local.length ? local : active;
  });
  const [sortMode, setSortMode] = useState<SortMode>("recommended");
  const list = useMemo(() => {
    const stats = new Map(
      inspectorsPool.map((u) => [u.id, selectInspectorStats(u, inspectionsAll, reviewsAll)]),
    );
    return sortInspectors(
      inspectorsPool,
      sortMode,
      stats,
      property?.area,
      property?.city,
    );
  }, [inspectorsPool, inspectionsAll, reviewsAll, sortMode, property?.area, property?.city]);
  const saved = useFanecto((s) => s.savedIds.includes(id));
  const toggleSave = useFanecto((s) => s.toggleSave);
  const user = useCurrentFanectoUser();
  const startRentalConversation = useFanecto((s) => s.startRentalConversation);
  const bookAndPayInspection = useFanecto((s) => s.bookAndPayInspection);
  const startInspectionInquiry = useFanecto((s) => s.startInspectionInquiry);
  const fileReport = useFanecto((s) => s.fileReport);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [inspectOpen, setInspectOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [inspectorId, setInspectorId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [messaging, setMessaging] = useState(false);
  const searchParams = Route.useSearch();

  useEffect(() => {
    let cancelled = false;
    setFetchState("loading");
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

  if (fetchState === "loading") {
    return (
      <SmartShell allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}>
        <div className="mx-auto max-w-lg px-4 py-20">
          <p className="text-sm text-muted-foreground">Loading this home…</p>
        </div>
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
  const gallery = listing.images.filter(Boolean);
  const selectedInspector = list.find((i) => i.id === inspectorId);
  const unitsLabel = unitsAvailabilityLabel(listing);
  const isListingLandlord = Boolean(user && user.id === listing.landlordId);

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
      toast.message("Sign in to message the landlord.");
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
      toast.message("Chat opened. You can message the landlord before booking an inspection.");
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
              <img
                src={gallery[active] ?? gallery[0]}
                alt=""
                className="media h-64 w-full object-cover sm:h-80"
              />
            ) : (
              <div className="flex h-64 w-full items-center justify-center bg-secondary text-sm text-muted-foreground sm:h-80">
                No photo yet
              </div>
            )}
          </button>
          {gallery.length > 1 ? (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {gallery.map((src, i) => (
                <button key={src} type="button" onClick={() => setActive(i)} className="shrink-0">
                  <img
                    src={src}
                    alt=""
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
          {gallery.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => {
                setActive(i);
                setLightbox(true);
              }}
              className={cn("relative min-h-28 overflow-hidden", i === 0 ? "col-span-2 row-span-2 min-h-80" : "")}
            >
              <img
                src={src}
                alt=""
                className="media h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
              />
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]">
          <div>
            <div className="flex flex-wrap gap-2">
              <InspectedBadge inspected={property.inspected} />
              {!available ? (
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium">
                  {property.status === "rented" ? "Rented" : "Unavailable"}
                </span>
              ) : null}
            </div>
            <h1 className="mt-3 font-display text-3xl font-medium tracking-tight sm:text-4xl">{property.title}</h1>
            <p className="mt-2 text-muted-foreground">
              {property.area}, {property.city} · {propertyTypeLabel(property.type)} · {bedsLabel(property.bedrooms)} ·{" "}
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
            {property.videoUrl ? (
              <a
                href={property.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Watch tour video
              </a>
            ) : null}
            <p className="mt-4 text-3xl font-semibold tabular-nums">
              {formatNaira(property.annualRent)}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {rentPeriodLabel(property.rentFrequency)}
              </span>
            </p>
            {property.serviceCharge ? (
              <p className="text-sm text-muted-foreground">Service charge {formatNaira(property.serviceCharge)} / year</p>
            ) : null}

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
            {provider ? (
              <Card className="mt-3 p-4">
                <div className="flex items-start gap-3">
                  <img src={provider.avatar} alt="" className="size-12 rounded-full object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{provider.displayName}</p>
                    <p className="text-xs text-muted-foreground">
                      {agent ? "Verified agent (authorised)" : "Landlord · lists directly"}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <FanectoVerifiedBadge user={provider} />
                      {provider.verificationStatus === "verified" ? <IdentityVerifiedBadge compact /> : null}
                    </div>
                    <Stars value={provider.rating} count={provider.reviewCount} />
                    <p className="mt-2 text-sm text-muted-foreground">{provider.bio}</p>
                  </div>
                </div>
                {agent && landlord ? (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Owner: {landlord.displayName}. Agent subscription plans are not part of Fanecto.
                  </p>
                ) : null}
              </Card>
            ) : null}

            {reviews.length ? (
              <div className="mt-8">
                <h2 className="font-display text-2xl">Reviews of this provider</h2>
                <ul className="mt-3 space-y-3">
                  {reviews.map((r) => (
                    <li key={r.id} className="rounded-xl bg-card p-4 shadow-[var(--shadow-border)]">
                      <Stars value={r.rating} />
                      <p className="mt-2 text-sm">{r.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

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
                  {isListingLandlord ? null : (
                    <Button variant="outline" disabled={messaging} onClick={() => void messageLandlord()}>
                      <MessageSquare className="size-4" />
                      {messaging ? "Opening chat…" : "Message landlord"}
                    </Button>
                  )}
                  <Button variant="charcoal" onClick={() => requireSeeker(() => setPayOpen(true))}>
                    Pay rent through Fanecto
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
                Fanecto fee on rent paid here is 5% of total rent, shown before you pay. Rent is captured by the
                backend&apos;s payment provider — until one is configured, the server records a mock capture.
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
              <option value="soonest">Soonest available</option>
            </select>
          </div>
          {list.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
              No inspectors cover this area yet. Try another listing or check back soon.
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
                      <span className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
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
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{ins.displayName}</span>
                          <FanectoVerifiedBadge user={ins} compact />
                        </div>
                        <InspectorCardMeta inspector={ins} inspections={inspectionsAll} reviews={reviewsAll} />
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
                  const res = await startInspectionInquiry(property.id, selectedInspector.id);
                  if (!res.ok) {
                    toast.error(res.error ?? "Could not request inspection");
                    return;
                  }
                  setInspectOpen(false);
                  toast.success("Request sent. The inspector will send a quote with the fee and transport cost. Chat opens after you pay.");
                  void navigate({ to: "/inspections" });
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
            <DialogTitle>Pay rent through Fanecto</DialogTitle>
            <DialogDescription>
              {formatNaira(property.annualRent)} rent · Fanecto fee 5% = {formatNaira(rentalFee(property.annualRent))}.
              Agent commission is not added unless an agreement specifies it — and Fanecto may only record that
              agreement.
            </DialogDescription>
          </DialogHeader>
          <CheckoutPanel
            title="Rental payment"
            lines={[
              { label: "Annual rent", value: property.annualRent },
              { label: "Fanecto fee (5%)", value: rentalFee(property.annualRent) },
            ]}
            total={rentalTotal(property.annualRent)}
            disclaimer="Availability is re-checked when a payment is committed. A failed uncaptured payment is not a refund."
          />
        </DialogContent>
      </Dialog>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report this listing</DialogTitle>
            <DialogDescription>Reports go to Fanecto operations. Do not include National ID numbers.</DialogDescription>
          </DialogHeader>
          <Label htmlFor="rep">Reason</Label>
          <Textarea id="rep" value={reportReason} onChange={(e) => setReportReason(e.target.value)} />
          <Button
            onClick={async () => {
              const r = await fileReport({
                reporterId: user?.id ?? "guest",
                targetType: "property",
                targetId: property.id,
                reason: reportReason || "Reported listing",
              });
              if (!r.ok) {
                toast.error(r.error ?? "Could not submit the report.");
                return;
              }
              setReportOpen(false);
              toast.success("Report submitted to operations.");
            }}
          >
            Submit report
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={lightbox} onOpenChange={setLightbox}>
        <DialogContent className="max-w-4xl border-0 bg-charcoal p-2 text-card sm:rounded-2xl">
          <DialogHeader className="sr-only">
            <DialogTitle>Photo</DialogTitle>
          </DialogHeader>
          {gallery[active] ? (
            <img
              src={gallery[active]}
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
  inspections,
  reviews,
}: {
  inspector: import("@/lib/fanecto/types").User;
  inspections: import("@/lib/fanecto/types").Inspection[];
  reviews: import("@/lib/fanecto/types").Review[];
}) {
  const stats = selectInspectorStats(inspector, inspections, reviews);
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
      <p className="mt-0.5 text-xs text-muted-foreground">Availability not set</p>
    </>
  );
}
